import { NextRequest, NextResponse } from 'next/server';
import connectToDatabase from '@/lib/db';
import Game from '@/models/Game';
import Result from '@/models/Result';
import {
    syncOfficialPowerball,
    syncOfficialMegaMillions,
    syncOfficialMillionaireForLife,
    syncOfficialPowerballXsOs
} from '@/lib/scrapers/officialNationalScraper';
import { scrapeCanadaLotteries } from '@/lib/scrapers/canadaScraper';
import { scrapeAustraliaLotteries } from '@/lib/scrapers/australiaScraper';
import { scrapeEuropeLotteries } from '@/lib/scrapers/europeScraper';
import { scrapeNewZealandLotteries } from '@/lib/scrapers/newZealandScraper';
import { scrapeSouthAfricaLotteries } from '@/lib/scrapers/southAfricaScraper';
import { scrapeNigeriaLotteries } from '@/lib/scrapers/nigeriaScraper';
import { scrapeStateFromLotteryUsa, StateScrapeResult } from '@/lib/scrapers/lotteryUsaScraper';
import { US_STATE_BATCHES } from '@/lib/autoSyncTrigger';
import { revalidatePath } from 'next/cache';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

const ALL_US_STATES = US_STATE_BATCHES.flat();

async function scrapeStatesConcurrently(stateSlugs: string[], concurrency = 12): Promise<StateScrapeResult[]> {
    const results: StateScrapeResult[] = [];
    for (let i = 0; i < stateSlugs.length; i += concurrency) {
        const chunk = stateSlugs.slice(i, i + concurrency);
        const chunkRes = await Promise.all(chunk.map(st => scrapeStateFromLotteryUsa(st)));
        results.push(...chunkRes);
    }
    return results;
}

export async function GET(request: NextRequest) {
    const searchParams = request.nextUrl.searchParams;
    const authHeader = request.headers.get('authorization') || '';
    const bearerSecret = authHeader.toLowerCase().startsWith('bearer ')
        ? authHeader.slice(7).trim()
        : '';
    const secret = bearerSecret || searchParams.get('secret');

    const expectedSecret = process.env.CRON_SECRET || 'allusa_cron_secure_2026';
    if (secret !== expectedSecret) {
        return NextResponse.json({ error: 'Unauthorized: Invalid cron secret' }, { status: 401 });
    }

    const startTime = Date.now();
    const specificState = searchParams.get('state'); // ?state=az or ?state=all
    const batchParam = searchParams.get('batch');    // ?batch=0 or ?batch=1
    const skipStates = searchParams.get('skip_states') === 'true';

    try {
        await connectToDatabase();

        let targetStates: string[] = [];
        if (!skipStates) {
            if (specificState) {
                targetStates = specificState === 'all'
                    ? ALL_US_STATES
                    : [specificState.toLowerCase().trim()];
            } else if (batchParam !== null && (batchParam === '0' || batchParam === '1')) {
                targetStates = US_STATE_BATCHES[parseInt(batchParam, 10)];
            } else {
                const currentMinute = new Date().getMinutes();
                const batchIndex = Math.floor(currentMinute / 5) % US_STATE_BATCHES.length;
                targetStates = US_STATE_BATCHES[batchIndex] || US_STATE_BATCHES[0];
            }
        }

        // Sync National, International, and Target US States simultaneously
        const [
            pbSync,
            mmSync,
            mflSync,
            xsOsSync,
            canadaSync,
            auSync,
            europeSync,
            nzSync,
            zaSync,
            ngSync,
            stateResults
        ] = await Promise.all([
            syncOfficialPowerball(),
            syncOfficialMegaMillions(),
            syncOfficialMillionaireForLife(),
            syncOfficialPowerballXsOs(),
            scrapeCanadaLotteries(),
            scrapeAustraliaLotteries(),
            scrapeEuropeLotteries(),
            scrapeNewZealandLotteries(),
            scrapeSouthAfricaLotteries(),
            scrapeNigeriaLotteries(),
            targetStates.length > 0 ? scrapeStatesConcurrently(targetStates, 12) : Promise.resolve([])
        ]);

        const nationalUpdates = [pbSync, mmSync, mflSync, xsOsSync].filter(Boolean);

        const totalStatesUpdated = stateResults.reduce((acc, r) => acc + (r.updatedCount || 0), 0);

        // Always refresh key global listing routes if any update landed
        if (
            totalStatesUpdated > 0 ||
            canadaSync.updatedCount > 0 ||
            auSync.updatedCount > 0 ||
            europeSync.updatedCount > 0 ||
            nzSync.updatedCount > 0 ||
            zaSync.updatedCount > 0 ||
            ngSync.updatedCount > 0 ||
            nationalUpdates.some(u => u?.updated)
        ) {
            try {
                revalidatePath('/');
                revalidatePath('/live-results');
                revalidatePath('/sitemap.xml');
                revalidatePath('/feed.xml');
            } catch (_) {}
        }

        const [totalGames, totalResults] = await Promise.all([
            Game.countDocuments(),
            Result.countDocuments()
        ]);

        const durationMs = Date.now() - startTime;

        return NextResponse.json({
            status: 'ok',
            message: 'AllUSALottery live sync completed successfully.',
            timestamp: new Date().toISOString(),
            durationMs,
            stats: {
                totalGames,
                totalResults
            },
            nationalSync: nationalUpdates,
            canadaSync,
            australiaSync: auSync,
            europeSync,
            newZealandSync: nzSync,
            southAfricaSync: zaSync,
            nigeriaSync: ngSync,
            stateSync: stateResults
        });

    } catch (error: any) {
        console.error('Cron live sync error:', error);
        return NextResponse.json({
            status: 'error',
            message: error.message || 'Internal Server Error'
        }, { status: 500 });
    }
}

export { GET as POST };
