import * as cheerio from 'cheerio';
import connectToDatabase from '@/lib/db';
import Game from '@/models/Game';
import Result from '@/models/Result';
import { revalidatePath } from 'next/cache';
import { parseDrawDateUtc, utcDateStr } from '@/lib/scrapers/syncUtils';

export interface SyncResult {
    game: string;
    drawDate: string;
    numbers: string[];
    specialBall?: string;
    jackpot?: string;
    updated: boolean;
    syncedStatesCount: number;
}

async function syncMultiStateDraw(opts: {
    gameName: string;
    slugRegex: string | RegExp;
    rawDateStr: string;
    numbers: string[];
    specialBall: string;
    jackpot?: string;
    revalidatePaths: string[];
    skipRevalidate?: boolean;
}): Promise<SyncResult | null> {
    const drawDate = parseDrawDateUtc(opts.rawDateStr);
    if (!drawDate || opts.numbers.length === 0) return null;

    const cleanDate = utcDateStr(drawDate);
    await connectToDatabase();

    const masterGame = await Game.findOne({ slug: opts.slugRegex }).sort({ lastDrawDate: -1 });
    const existingLastDate = masterGame?.lastDrawDate ? utcDateStr(new Date(masterGame.lastDrawDate)) : null;

    // Check if any matching state still has older lastDrawDate (keeps all participating states aligned)
    const staleCount = await Game.countDocuments({
        slug: opts.slugRegex,
        $or: [
            { lastDrawDate: { $lt: new Date(`${cleanDate}T00:00:00.000Z`) } },
            { lastDrawDate: { $exists: false } }
        ]
    });

    const isNew = !existingLastDate || cleanDate > existingLastDate || staleCount > 0;

    if (isNew) {
        const gameSet: Record<string, any> = {
            numbers: opts.numbers,
            powerBall: opts.specialBall,
            lastDrawDate: drawDate
        };
        if (opts.jackpot) {
            gameSet.jackpot = opts.jackpot;
        }

        const updateResult = await Game.updateMany(
            { slug: opts.slugRegex },
            { $set: gameSet }
        );

        const allGames = await Game.find({ slug: opts.slugRegex }).select('_id stateSlug slug').lean();
        const dayStart = new Date(`${cleanDate}T00:00:00.000Z`);
        const dayEnd = new Date(`${cleanDate}T23:59:59.999Z`);

        // Remove any midnight/misaligned same-day duplicates first or upsert cleanly at noon UTC
        const gameIds = allGames.map(g => g._id);
        await Result.deleteMany({
            gameId: { $in: gameIds },
            date: { $gte: dayStart, $lte: dayEnd, $ne: drawDate }
        });

        const resultBulk = allGames.map(g => ({
            updateOne: {
                filter: { gameId: g._id, date: drawDate },
                update: {
                    $set: {
                        gameId: g._id,
                        date: drawDate,
                        numbers: opts.numbers,
                        powerBall: opts.specialBall,
                        ...(opts.jackpot ? { jackpot: opts.jackpot } : {})
                    }
                },
                upsert: true
            }
        }));

        if (resultBulk.length > 0) {
            await Result.bulkWrite(resultBulk);
        }

        if (!opts.skipRevalidate) {
            const pathsToRevalidate = new Set<string>(opts.revalidatePaths);
            for (const g of allGames as any[]) {
                if (g.stateSlug && g.slug) {
                    pathsToRevalidate.add(`/results/${g.stateSlug}`);
                    pathsToRevalidate.add(`/results/${g.stateSlug}/${g.slug}`);
                }
            }
            pathsToRevalidate.add('/');
            pathsToRevalidate.add('/live-results');

            for (const p of pathsToRevalidate) {
                try {
                    revalidatePath(p);
                } catch (_) {}
            }
        }

        return {
            game: opts.gameName,
            drawDate: cleanDate,
            numbers: opts.numbers,
            specialBall: opts.specialBall,
            jackpot: opts.jackpot,
            updated: true,
            syncedStatesCount: updateResult.modifiedCount || allGames.length
        };
    }

    return {
        game: opts.gameName,
        drawDate: cleanDate,
        numbers: opts.numbers,
        specialBall: opts.specialBall,
        jackpot: opts.jackpot,
        updated: false,
        syncedStatesCount: 0
    };
}

/**
 * 1. Powerball Official Open Data Sync (NY State Open Data Portal, $0/mo)
 */
export async function syncOfficialPowerball(opts?: { skipRevalidate?: boolean }): Promise<SyncResult | null> {
    const fetchOpts: RequestInit & { next?: { revalidate: number } } = {
        headers: { 'User-Agent': 'AllUSALottery-Bot/1.0' },
        signal: AbortSignal.timeout(8000),
        ...(opts?.skipRevalidate ? {} : { next: { revalidate: 0 } })
    };

    try {
        const url = 'https://data.ny.gov/resource/d6yy-54nr.json?$limit=3&$order=draw_date%20DESC';
        const res = await fetch(url, fetchOpts);
        if (res.ok) {
            const data = await res.json();
            if (Array.isArray(data) && data.length > 0) {
                const latest = data[0];
                const parts = (latest.winning_numbers || '').trim().split(/\s+/).filter(Boolean);
                if (parts.length >= 6) {
                    if (latest.double_play_winning_numbers) {
                        const dpParts = String(latest.double_play_winning_numbers).trim().split(/\s+/).filter(Boolean);
                        if (dpParts.length >= 6) {
                            await syncMultiStateDraw({
                                gameName: 'Powerball Double Play',
                                slugRegex: 'powerball-double-play',
                                rawDateStr: latest.draw_date,
                                numbers: dpParts.slice(0, 5),
                                specialBall: dpParts[5],
                                revalidatePaths: ['/results/ny/powerball-double-play', '/results/az/powerball-double-play', '/results/fl/powerball-double-play'],
                                skipRevalidate: opts?.skipRevalidate
                            });
                        }
                    }

                    return await syncMultiStateDraw({
                        gameName: 'Powerball',
                        slugRegex: 'powerball',
                        rawDateStr: latest.draw_date,
                        numbers: parts.slice(0, 5),
                        specialBall: parts[5],
                        revalidatePaths: ['/', '/live-results', '/results/az/powerball', '/results/ny/powerball', '/results/ca/powerball', '/results/tx/powerball'],
                        skipRevalidate: opts?.skipRevalidate
                    });
                }
            }
        }
    } catch (_) {
        // Fall through cleanly to Powerball.com official backup
    }

    try {
        const fallbackRes = await fetch('https://www.powerball.com/', {
            headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/124.0.0.0' },
            signal: AbortSignal.timeout(7000),
            ...(opts?.skipRevalidate ? {} : { next: { revalidate: 0 } })
        });
        if (!fallbackRes.ok) return null;

        const $ = cheerio.load(await fallbackRes.text());
        const card = $('#numbers .card').first();
        const rawDateStr = card.find('.title-date').first().text().trim();
        const whites = card.find('.white-balls').map((_, el) => $(el).text().trim()).get().filter((x) => /^\d+$/.test(x));
        const redBall = card.find('.powerball').first().text().trim();
        if (!rawDateStr || whites.length < 5 || !/^\d+$/.test(redBall)) return null;

        return await syncMultiStateDraw({
            gameName: 'Powerball',
            slugRegex: 'powerball',
            rawDateStr,
            numbers: whites.slice(0, 5),
            specialBall: redBall,
            revalidatePaths: ['/', '/live-results', '/results/az/powerball', '/results/ny/powerball', '/results/ca/powerball', '/results/tx/powerball'],
            skipRevalidate: opts?.skipRevalidate
        });
    } catch (err: any) {
        console.error('Error in syncOfficialPowerball fallback:', err.message);
        return null;
    }
}

/**
 * 2. Mega Millions Official Open Data Sync (NY State Open Data Portal, $0/mo)
 */
export async function syncOfficialMegaMillions(opts?: { skipRevalidate?: boolean }): Promise<SyncResult | null> {
    try {
        const url = 'https://data.ny.gov/resource/5xaw-6ayf.json?$limit=3&$order=draw_date%20DESC';
        const res = await fetch(url, {
            headers: { 'User-Agent': 'AllUSALottery-Bot/1.0' },
            signal: AbortSignal.timeout(8000),
            ...(opts?.skipRevalidate ? {} : { next: { revalidate: 0 } })
        });
        if (!res.ok) return null;

        const data = await res.json();
        if (!Array.isArray(data) || data.length === 0) return null;

        const latest = data[0];
        const numbers = (latest.winning_numbers || '').trim().split(/\s+/).filter(Boolean);
        const megaBall = latest.mega_ball ? latest.mega_ball.trim() : '';
        if (numbers.length < 5) return null;

        return await syncMultiStateDraw({
            gameName: 'Mega Millions',
            slugRegex: 'mega-millions',
            rawDateStr: latest.draw_date,
            numbers,
            specialBall: megaBall,
            revalidatePaths: ['/', '/live-results', '/results/az/mega-millions', '/results/ny/mega-millions', '/results/ca/mega-millions'],
            skipRevalidate: opts?.skipRevalidate
        });
    } catch (err: any) {
        console.error('Error in syncOfficialMegaMillions:', err.message);
        return null;
    }
}

/**
 * 3. Millionaire for Life (succeeded retired Cash4Life in 2026) Official Open Data Sync
 * Dataset ID a4w9-a3tp (NY State Open Data Portal, $0/mo)
 */
export async function syncOfficialMillionaireForLife(opts?: { skipRevalidate?: boolean }): Promise<SyncResult | null> {
    try {
        const url = 'https://data.ny.gov/resource/a4w9-a3tp.json?$limit=3&$order=draw_date%20DESC';
        const res = await fetch(url, {
            headers: { 'User-Agent': 'AllUSALottery-Bot/1.0' },
            signal: AbortSignal.timeout(6000),
            ...(opts?.skipRevalidate ? {} : { next: { revalidate: 0 } })
        });
        if (!res.ok) return null;

        const data = await res.json();
        if (!Array.isArray(data) || data.length === 0) return null;

        const latest = data[0];
        const numbers = (latest.winning_numbers || '').trim().split(/\s+/).filter(Boolean);
        const millBall = latest.mill_ball ? String(latest.mill_ball).trim() : '';
        if (numbers.length < 5) return null;

        return await syncMultiStateDraw({
            gameName: 'Millionaire for Life',
            slugRegex: /^millionaire-for-life$|^cash-?4-?life$/i,
            rawDateStr: latest.draw_date,
            numbers,
            specialBall: millBall,
            revalidatePaths: ['/', '/live-results', '/results/ny/millionaire-for-life', '/results/ga/millionaire-for-life'],
            skipRevalidate: opts?.skipRevalidate
        });
    } catch (err: any) {
        console.error('Error in syncOfficialMillionaireForLife:', err.message);
        return null;
    }
}

/**
 * 4. Powerball Xs & Os Official Multi-State Sync (powerball.com, Sunday NFL team selections)
 */
export async function syncOfficialPowerballXsOs(opts?: { skipRevalidate?: boolean }): Promise<SyncResult | null> {
    try {
        const url = 'https://www.powerball.com/powerball-xs-os';
        const res = await fetch(url, {
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
                'Accept': 'text/html,application/xhtml+xml'
            },
            signal: AbortSignal.timeout(6000),
            ...(opts?.skipRevalidate ? {} : { next: { revalidate: 0 } })
        });
        if (!res.ok) return null;

        const html = await res.text();
        const $ = cheerio.load(html);
        const rawDateStr = $('.title-date').first().text().trim();
        const teams = $('.item-powerball-xs-os')
            .map((_, el) => $(el).text().replace(/\s+/g, '').trim().toUpperCase())
            .get()
            .filter((code) => /^[A-Z]{2,5}$/.test(code));

        if (!rawDateStr || teams.length === 0) return null;

        const jackpot = $('.game-jackpot-number').first().text().replace(/\s+/g, ' ').trim() || undefined;

        return await syncMultiStateDraw({
            gameName: 'Powerball Xs & Os',
            slugRegex: 'powerball-xs-os',
            rawDateStr,
            numbers: teams,
            specialBall: '',
            jackpot,
            revalidatePaths: ['/', '/live-results', '/results/az/powerball-xs-os'],
            skipRevalidate: opts?.skipRevalidate
        });
    } catch (err: any) {
        console.error('Error in syncOfficialPowerballXsOs:', err.message);
        return null;
    }
}

// Backward-compatible alias used by route imports
export const syncOfficialCash4Life = syncOfficialMillionaireForLife;
