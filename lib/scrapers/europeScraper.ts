import * as cheerio from 'cheerio';
import connectToDatabase from '@/lib/db';
import Game from '@/models/Game';
import { revalidatePath } from 'next/cache';
import { parseDrawDateUtc, upsertGameAndResult } from '@/lib/scrapers/syncUtils';
import { extractCleanBonusTokens } from '@/lib/lotteryStatistics';

export interface EuropeScrapeResult {
    totalScraped: number;
    updatedCount: number;
    updatedGames: string[];
    error?: string;
}

export const ALL_EU_STATES = [
    'eu', 'uk', 'uk-eng', 'uk-sct', 'uk-wls', 'uk-nir',
    'ie', 'es', 'es-cat', 'it', 'fr', 'eu-de', 'de-by'
];

interface ParsedGameItem {
    targetSlug: string;
    stateSlugs: string[];
    name: string;
    drawDate: Date;
    exactTimestamp?: boolean;
    numbers: string[];
    bonusBall?: string;
}

const FEED_CONFIGS = [
    { url: 'https://www.lotteryextreme.com/uk/', label: 'UK Feed' },
    { url: 'https://www.lotteryextreme.com/ireland/', label: 'Ireland Feed' },
    { url: 'https://www.lotteryextreme.com/euromillions/', label: 'EuroMillions Feed' },
    { url: 'https://www.lotteryextreme.com/eurojackpot/', label: 'EuroJackpot Feed' },
    { url: 'https://www.lotteryextreme.com/eurodreams/', label: 'EuroDreams Feed' },
    { url: 'https://www.lotteryextreme.com/la-primitiva/', label: 'Spain La Primitiva' },
    { url: 'https://www.lotteryextreme.com/bonoloto/', label: 'Spain Bonoloto' },
    { url: 'https://www.lotteryextreme.com/superenalotto/', label: 'Italy SuperEnalotto' },
    { url: 'https://www.lotteryextreme.com/lotto_de/', label: 'Germany Feed' },
    { url: 'https://www.lotteryextreme.com/el-gordo-de-la-primitiva/', label: 'Spain El Gordo' },
    { url: 'https://www.lotteryextreme.com/lototurf/', label: 'Spain Lototurf' },
    { url: 'https://www.lotteryextreme.com/49s/', label: 'UK 49s Feed' },
    { url: 'https://www.lotteryextreme.com/france-loto/results', label: 'France Loto Feed' },
    { url: 'https://www.lotteryextreme.com/france-loto/keno-results', label: 'France Keno Feed' },
    { url: 'https://www.lotteryextreme.com/viking-lotto/results', label: 'Viking Lotto Feed' }
];

const GAME_ROUTING: { pattern: RegExp; targetSlug: string; stateSlugs: string[] }[] = [
    { pattern: /euromillions\s*hotpicks/i, targetSlug: 'euromillions-hotpicks', stateSlugs: ['uk', 'uk-eng', 'uk-sct', 'uk-wls', 'uk-nir'] },
    { pattern: /euromillions|euro\s*millions/i, targetSlug: 'euromillions', stateSlugs: ['eu', 'uk', 'uk-eng', 'uk-sct', 'uk-wls', 'uk-nir', 'ie', 'es', 'es-cat', 'fr'] },
    { pattern: /euro\s*jackpot/i, targetSlug: 'eurojackpot', stateSlugs: ['eu', 'it', 'eu-de', 'de-by'] },
    { pattern: /euro\s*dreams/i, targetSlug: 'eurodreams', stateSlugs: ['eu', 'ie', 'es', 'es-cat', 'fr'] },
    { pattern: /^lotto\s*hotpicks/i, targetSlug: 'lotto-hotpicks', stateSlugs: ['uk', 'uk-eng', 'uk-sct', 'uk-wls', 'uk-nir'] },
    { pattern: /^lotto\s*plus\s*1/i, targetSlug: 'lotto-plus-1', stateSlugs: ['ie'] },
    { pattern: /^lotto\s*plus\s*2/i, targetSlug: 'lotto-plus-2', stateSlugs: ['ie'] },
    { pattern: /lotto\s*6aus49|samstag\s*lotto|mittwoch\s*lotto|^lotto\s+(?:mittwoch|samstag)/i, targetSlug: 'lotto-6aus49', stateSlugs: ['eu-de', 'de-by'] },
    { pattern: /^lotto(?:\s|$)/i, targetSlug: 'uk-lotto', stateSlugs: ['uk', 'uk-eng', 'uk-sct', 'uk-wls', 'uk-nir'] },
    { pattern: /thunderball/i, targetSlug: 'thunderball', stateSlugs: ['uk', 'uk-eng', 'uk-sct', 'uk-wls', 'uk-nir'] },
    { pattern: /set\s*for\s*life/i, targetSlug: 'set-for-life', stateSlugs: ['uk', 'uk-eng', 'uk-sct', 'uk-wls', 'uk-nir'] },
    { pattern: /daily\s*million\s*plus/i, targetSlug: 'daily-million-plus', stateSlugs: ['ie'] },
    { pattern: /daily\s*million/i, targetSlug: 'daily-million', stateSlugs: ['ie'] },
    { pattern: /gordo/i, targetSlug: 'el-gordo', stateSlugs: ['es', 'es-cat'] },
    { pattern: /primitiva/i, targetSlug: 'la-primitiva', stateSlugs: ['es', 'es-cat'] },
    { pattern: /bonoloto/i, targetSlug: 'bonoloto', stateSlugs: ['es', 'es-cat'] },
    { pattern: /lototurf/i, targetSlug: 'lototurf', stateSlugs: ['es', 'es-cat'] },
    { pattern: /superenalotto/i, targetSlug: 'superenalotto', stateSlugs: ['it'] },
    { pattern: /germany\s*keno|keno\s*deutschland/i, targetSlug: 'keno-germany', stateSlugs: ['eu-de', 'de-by'] }
];

function extractBallsFromUl($: cheerio.CheerioAPI, root: any): { numbers: string[]; bonusParts: string[] } {
    const numbers: string[] = [];
    const bonusParts: string[] = [];
    let isBonus = false;

    $(root).find('li').each((_, b) => {
        const bEl = $(b);
        if (bEl.hasClass('dbx')) {
            isBonus = true;
            return;
        }
        const val = bEl.text().trim();
        if (/^\d+$/.test(val)) {
            if (isBonus) bonusParts.push(val);
            else numbers.push(val);
        }
    });

    return { numbers, bonusParts };
}

async function fetchEuHtml(url: string, timeoutMs = 7000): Promise<string | null> {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeoutMs);
    try {
        const res = await fetch(url, {
            signal: controller.signal,
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
                'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
                'Accept-Language': 'en-US,en;q=0.9,it;q=0.8,de;q=0.8,es;q=0.8',
            },
            next: { revalidate: 0 }
        });
        if (!res.ok) return null;
        return await res.text();
    } catch {
        return null;
    } finally {
        clearTimeout(timeoutId);
    }
}

async function scrapeSupplementaryEuropeFeeds(parsedItems: ParsedGameItem[]): Promise<void> {
    await Promise.allSettled([
        // 1. Scottish Children's Lottery (uk-sct)
        (async () => {
            const html = await fetchEuHtml('https://www.scottishchildrenslottery.com/results');
            if (!html) return;
            const $ = cheerio.load(html);
            $('table tbody tr, tr[class^="row-"]').slice(0, 6).each((_, tr) => {
                const tds = $(tr).find('td');
                if (tds.length < 7) return;
                const drawDate = parseDrawDateUtc(tds.eq(0).text().trim(), 12, { dayFirst: true });
                if (!drawDate) return;
                const mainNums: string[] = [];
                for (let i = 1; i <= 5; i++) {
                    const v = tds.eq(i).text().trim();
                    if (/^\d+$/.test(v)) mainNums.push(String(parseInt(v, 10)));
                }
                const bonus = tds.eq(6).text().trim();
                if (mainNums.length === 5) {
                    parsedItems.push({
                        targetSlug: 'scottish-childrens-lottery',
                        stateSlugs: ['uk-sct'],
                        name: "Scottish Children's Lottery",
                        drawDate,
                        numbers: mainNums,
                        bonusBall: /^\d+$/.test(bonus) ? String(parseInt(bonus, 10)) : undefined,
                    });
                }
            });
        })(),

        // 2. UK Lotto HotPicks (uk.lottonumbers.com SSR table)
        (async () => {
            const html = await fetchEuHtml('https://uk.lottonumbers.com/lotto-hotpicks/results');
            if (!html) return;
            const $ = cheerio.load(html);
            const ukStates = ['uk', 'uk-eng', 'uk-sct', 'uk-wls', 'uk-nir'];
            $('ul.balls').has('li.ball-round-1').slice(0, 5).each((_, ul) => {
                const row = $(ul).closest('tr');
                const dateTxt = (row.length ? row.find('td').first().text() : $(ul).parent().prev().text()).replace(/\s+/g, ' ').trim();
                const drawDate = parseDrawDateUtc(dateTxt, 12, { dayFirst: true });
                if (!drawDate) return;
                const nums = $(ul).find('li.ball-round-1')
                    .map((__, li) => $(li).text().trim())
                    .get()
                    .filter(v => /^\d+$/.test(v))
                    .map(v => String(parseInt(v, 10)));
                if (nums.length === 6) {
                    parsedItems.push({
                        targetSlug: 'lotto-hotpicks',
                        stateSlugs: ukStates,
                        name: 'Lotto HotPicks',
                        drawDate,
                        numbers: nums,
                    });
                }
            });
        })(),

        // 3. Italy 10eLotto
        (async () => {
            const html = await fetchEuHtml('https://www.estrazionedellotto.it/10elotto');
            if (!html) return;
            const $ = cheerio.load(html);
            const card = $('.lottoDraws').first();
            const heading = card.prevAll('h2, h3').first().find('strong').text().trim() || $('h2 strong').first().text().trim();
            const drawDate = parseDrawDateUtc(heading, 19, { dayFirst: true });
            if (!drawDate) return;
            const nums = card.find('ul.ballRow li.ball')
                .map((_, li) => $(li).text().trim())
                .get()
                .filter(v => /^\d+$/.test(v))
                .map(v => String(parseInt(v, 10)));
            const oro = card.find('.altStats').first().find('.goldenBall').first().text().trim();
            if (nums.length >= 10) {
                parsedItems.push({
                    targetSlug: '10elotto',
                    stateSlugs: ['it'],
                    name: '10eLotto',
                    drawDate,
                    numbers: nums.slice(0, 20),
                    bonusBall: /^\d+$/.test(oro) ? `Numero Oro: ${parseInt(oro, 10)}` : undefined,
                });
            }
        })(),

        // 4. Italy SiVinceTutto
        (async () => {
            const html = await fetchEuHtml('https://www.estrazionedellotto.it/sivincetutto');
            if (!html) return;
            const $ = cheerio.load(html);
            const card = $('.lottoDraws').first();
            const heading = card.prevAll('h2, h3').first().find('strong').text().trim() || $('h2 strong').first().text().trim();
            const drawDate = parseDrawDateUtc(heading, 20, { dayFirst: true });
            if (!drawDate) return;
            const nums = card.find('ul.ballRow li.ball')
                .map((_, li) => $(li).text().trim())
                .get()
                .filter(v => /^\d+$/.test(v))
                .map(v => String(parseInt(v, 10)));
            if (nums.length === 6) {
                parsedItems.push({
                    targetSlug: 'sivincetutto',
                    stateSlugs: ['it'],
                    name: 'SiVinceTutto',
                    drawDate,
                    numbers: nums,
                });
            }
        })(),

        // 5. Italy MillionDAY (first card = latest draw of day)
        (async () => {
            const html = await fetchEuHtml('https://www.estrazionedellotto.it/million-day/risultati-millionday');
            if (!html) return;
            const $ = cheerio.load(html);
            const card = $('.lottoDraws').first();
            const drawDate = parseDrawDateUtc(card.find('strong').first().text().trim(), 20, { dayFirst: true });
            if (!drawDate) return;
            const rows = card.find('ul.ballRow');
            const mainNums = rows.eq(0).find('li.ball')
                .map((_, li) => $(li).text().trim())
                .get()
                .filter(v => /^\d+$/.test(v))
                .map(v => String(parseInt(v, 10)));
            const extraNums = rows.eq(1).find('li.ball')
                .map((_, li) => $(li).text().trim())
                .get()
                .filter(v => /^\d+$/.test(v))
                .map(v => String(parseInt(v, 10)));
            if (mainNums.length === 5) {
                parsedItems.push({
                    targetSlug: 'millionday',
                    stateSlugs: ['it'],
                    name: 'MillionDAY',
                    drawDate,
                    numbers: mainNums,
                    bonusBall: extraNums.length > 0 ? `Extra: ${extraNums.join(', ')}` : undefined,
                });
            }
        })(),

        // 6. Italy VinciCasa
        (async () => {
            const html = await fetchEuHtml('https://www.estrazionedellotto.it/vinci-casa/risultati-vinci-casa');
            if (!html) return;
            const $ = cheerio.load(html);
            $('.lottoDraws').slice(0, 6).each((_, cardEl) => {
                const card = $(cardEl);
                const drawDate = parseDrawDateUtc(card.find('strong').first().text().trim(), 20, { dayFirst: true });
                if (!drawDate) return;
                const nums = card.find('ul.ballRow li.ball')
                    .map((__, li) => $(li).text().trim())
                    .get()
                    .filter(v => /^\d+$/.test(v))
                    .map(v => String(parseInt(v, 10)));
                if (nums.length === 5) {
                    parsedItems.push({
                        targetSlug: 'vincicasa',
                        stateSlugs: ['it'],
                        name: 'VinciCasa',
                        drawDate,
                        numbers: nums,
                    });
                }
            });
        })(),

        // 7. Germany GlücksSpirale (official Lotto Schleswig-Holstein JSON payload)
        (async () => {
            const html = await fetchEuHtml('https://www.lotto-sh.de/gluecksspirale/gewinnzahlen', 8500);
            if (!html) return;
            const normalized = html.replace(/\\+"/g, '"');
            const m = normalized.match(/"lottery_identifier":"gluecksspirale"[\s\S]{0,300}?"drawing_time":"(20\d{2}-\d{2}-\d{2})T[^"]+"[\s\S]{0,400}?"ticket_numbers":\["(\d{7})"\],"tier":7/);
            if (!m) return;
            const drawDate = parseDrawDateUtc(m[1], 19);
            if (!drawDate) return;
            parsedItems.push({
                targetSlug: 'glucksspirale',
                stateSlugs: ['eu-de', 'de-by'],
                name: 'GlücksSpirale',
                drawDate,
                numbers: m[2].split(''),
            });
        })(),

        // 8. Catalonia La Grossa del Divendres / Superdivendres (La Vanguardia latest article)
        (async () => {
            const indexHtml = await fetchEuHtml('https://www.lavanguardia.com/loterias');
            if (!indexHtml) return;
            const $idx = cheerio.load(indexHtml);
            const grossaHref = $idx('a')
                .map((_, a) => $idx(a).attr('href'))
                .get()
                .find(h => h && /\/loterias\/.*grossa.*\.html/i.test(h));
            if (!grossaHref) return;
            const artUrl = grossaHref.startsWith('http') ? grossaHref : `https://www.lavanguardia.com${grossaHref}`;
            const artHtml = await fetchEuHtml(artUrl);
            if (!artHtml) return;
            const $art = cheerio.load(artHtml);
            const bodyText = $art('body').text().replace(/\s+/g, ' ').trim();
            const headline = `${$art('h1').first().text()} ${$art('title').text()} ${artUrl}`;
            const drawDate = parseDrawDateUtc(headline, 19);
            const resMatch = bodyText.match(/Resultado(?:\s+de)?\s+(?:la\s+)?Grossa(?:\s+del)?\s+(?:super)?divendres[^0-9]{0,40}(\d{5})/i);
            if (drawDate && resMatch) {
                parsedItems.push({
                    targetSlug: 'la-grossa',
                    stateSlugs: ['es-cat'],
                    name: 'La Grossa de Catalunya',
                    drawDate,
                    numbers: resMatch[1].split(''),
                });
            }
        })(),
    ]);
}

export async function scrapeEuropeLotteries(): Promise<EuropeScrapeResult> {
    const parsedItems: ParsedGameItem[] = [];

    const fetchPromises = FEED_CONFIGS.map(async (feed) => {
        try {
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 7000);

            const res = await fetch(feed.url, {
                headers: {
                    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
                    'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8'
                },
                signal: controller.signal,
                next: { revalidate: 0 }
            });
            clearTimeout(timeoutId);

            if (!res.ok) return;

            const html = await res.text();
            const $ = cheerio.load(html);

            // 1. Table-layout LotteryExtreme archives (France Loto, France Keno, Viking Lotto)
            if (feed.url.includes('/france-loto/') || feed.url.includes('/viking-lotto/')) {
                $('tr.cy').slice(0, 12).each((_, trEl) => {
                    const headerText = $(trEl).find('td.cx').text().replace(/\s+/g, ' ').trim();
                    if (!headerText) return;
                    const isKeno = feed.url.includes('keno');
                    const isViking = feed.url.includes('viking-lotto');
                    const hourUtc = isKeno ? (/midi/i.test(headerText) ? 13 : 20) : 12;
                    const drawDate = parseDrawDateUtc(headerText, hourUtc, { dayFirst: true });
                    if (!drawDate) return;

                    const drawRow = $(trEl).next('tr');
                    const { numbers, bonusParts } = extractBallsFromUl($, drawRow.find('ul.displayball'));
                    if (numbers.length === 0) return;

                    parsedItems.push({
                        targetSlug: isKeno ? 'keno-france' : isViking ? 'viking-lotto' : 'french-loto',
                        stateSlugs: isViking ? ['eu'] : ['fr'],
                        name: isKeno ? 'Keno France' : isViking ? 'Viking Lotto' : 'French Loto',
                        drawDate,
                        exactTimestamp: isKeno,
                        numbers,
                        bonusBall: bonusParts.join(', ') || undefined,
                    });
                });
                return;
            }

            $('.xgm1').each((_, el) => {
                const titleText = $(el).text().replace(/\s+/g, ' ').trim();
                const xgm2 = $(el).next('.xgm2');

                // Distinguish 2:00pm vs 9:00pm for Ireland Daily Million
                let hourUtc = 12;
                let exactTimestamp = false;
                if (/2:00\s*pm/i.test(titleText)) {
                    hourUtc = 14;
                    exactTimestamp = true;
                } else if (/9:00\s*pm/i.test(titleText)) {
                    hourUtc = 21;
                    exactTimestamp = true;
                }

                const drawDate = parseDrawDateUtc(titleText, hourUtc);
                if (!drawDate) return;

                // Dedicated UK 49s parser (Lunchtime & Teatime ULs inside .xgm2)
                if (feed.url.includes('/49s/')) {
                    const ukStates = ['uk', 'uk-eng', 'uk-sct', 'uk-wls', 'uk-nir'];
                    xgm2.find('ul.displayball').each((__, ulEl) => {
                        let prevTxt = '';
                        let node = ulEl.previousSibling;
                        while (node && !prevTxt) {
                            if (node.type === 'text' && node.data && node.data.trim()) {
                                prevTxt = node.data.trim();
                            } else if (node.type === 'tag' && $(node).text().trim()) {
                                prevTxt = $(node).text().trim();
                            }
                            node = node.previousSibling;
                        }
                        if (!/lunchtime|teatime/i.test(prevTxt)) return;
                        const isTea = /teatime/i.test(prevTxt);
                        const { numbers, bonusParts } = extractBallsFromUl($, ulEl);
                        if (numbers.length >= 6) {
                            parsedItems.push({
                                targetSlug: isTea ? 'uk-49s-teatime' : 'uk-49s-lunchtime',
                                stateSlugs: ukStates,
                                name: isTea ? 'UK 49s Teatime' : 'UK 49s Lunchtime',
                                drawDate,
                                numbers: numbers.slice(0, 6),
                                bonusBall: bonusParts[0] || undefined,
                            });
                        }
                    });
                    return;
                }

                // Dedicated El Gordo feed title omits game name ("29 noviembre 2026 ...")
                if (feed.url.includes('/el-gordo-de-la-primitiva/')) {
                    const { numbers, bonusParts } = extractBallsFromUl($, xgm2.find('ul.displayball'));
                    if (numbers.length > 0) {
                        parsedItems.push({
                            targetSlug: 'el-gordo',
                            stateSlugs: ['es', 'es-cat'],
                            name: 'El Gordo de la Primitiva',
                            drawDate,
                            numbers,
                            bonusBall: bonusParts.join(', ') || undefined,
                        });
                    }
                    return;
                }

                // Extract German add-on games (Spiel 77 & Super 6) embedded in lotto_de card text
                if (feed.url.includes('/lotto_de/')) {
                    const cardTxt = xgm2.text().replace(/\s+/g, ' ').trim();
                    const s77 = cardTxt.match(/Spiel\s*77:\s*([0-9\s]{7,20})/i);
                    if (s77) {
                        const digits = s77[1].replace(/\D+/g, '').split('').slice(0, 7);
                        if (digits.length === 7) {
                            parsedItems.push({
                                targetSlug: 'spiel-77',
                                stateSlugs: ['eu-de', 'de-by'],
                                name: 'Spiel 77',
                                drawDate,
                                numbers: digits,
                            });
                        }
                    }
                    const sup6 = cardTxt.match(/Super\s*6:\s*([0-9\s]{6,18})/i);
                    if (sup6) {
                        const digits = sup6[1].replace(/\D+/g, '').split('').slice(0, 6);
                        if (digits.length === 6) {
                            parsedItems.push({
                                targetSlug: 'super-6',
                                stateSlugs: ['eu-de', 'de-by'],
                                name: 'Super 6',
                                drawDate,
                                numbers: digits,
                            });
                        }
                    }
                }

                const { numbers, bonusParts } = extractBallsFromUl($, xgm2.find('ul.displayball'));
                if (numbers.length === 0) return;

                for (const route of GAME_ROUTING) {
                    if (route.pattern.test(titleText)) {
                        let targetSlug = route.targetSlug;
                        let stateSlugs = route.stateSlugs;

                        if (feed.url.includes('/ireland/') && targetSlug === 'uk-lotto') {
                            targetSlug = 'irish-lotto';
                            stateSlugs = ['ie', 'uk-nir'];
                        } else if (feed.url.includes('/lotto_de/') && targetSlug === 'uk-lotto') {
                            targetSlug = 'lotto-6aus49';
                            stateSlugs = ['eu-de', 'de-by'];
                        }

                        let mainNumbers = numbers;
                        let bonusBall = bonusParts.join(', ');

                        if (targetSlug === 'superenalotto' && mainNumbers.length >= 8) {
                            bonusBall = `Jolly: ${mainNumbers[6]}, SuperStar: ${mainNumbers[7]}`;
                            mainNumbers = mainNumbers.slice(0, 6);
                        } else if ((targetSlug === 'la-primitiva' || targetSlug === 'bonoloto') && mainNumbers.length >= 8) {
                            bonusBall = `Compl: ${mainNumbers[6]}, Reintegro: ${mainNumbers[7]}`;
                            mainNumbers = mainNumbers.slice(0, 6);
                        } else if (targetSlug === 'lotto-6aus49' && mainNumbers.length >= 7) {
                            bonusBall = `Superzahl: ${mainNumbers[6]}`;
                            mainNumbers = mainNumbers.slice(0, 6);
                        } else if (targetSlug === 'uk-lotto' && bonusParts.length > 1) {
                            bonusBall = bonusParts[bonusParts.length - 1];
                        }

                        parsedItems.push({
                            targetSlug,
                            stateSlugs,
                            name: titleText.split(/[-–\n(]/)[0].trim(),
                            drawDate,
                            exactTimestamp,
                            numbers: mainNumbers,
                            bonusBall: bonusBall || undefined
                        });
                        break;
                    }
                }
            });
        } catch (feedErr: any) {
            console.warn(`[EuropeScraper] Feed warning for ${feed.label}:`, feedErr.message);
        }
    });

    await Promise.allSettled([
        ...fetchPromises,
        scrapeSupplementaryEuropeFeeds(parsedItems),
    ]);

    if (parsedItems.length === 0) {
        return {
            totalScraped: 0,
            updatedCount: 0,
            updatedGames: [],
            error: 'No European game items could be parsed from feeds'
        };
    }

    await connectToDatabase();

    const targetSlugs = [...new Set(parsedItems.map(i => i.targetSlug))];
    const allEuGames = await Game.find({
        stateSlug: { $in: ALL_EU_STATES },
        slug: { $in: targetSlugs }
    });

    let updatedCount = 0;
    const updatedGames: string[] = [];
    const byGame = new Map<string, { gameDoc: any; item: ParsedGameItem }[]>();

    for (const item of parsedItems) {
        const stateSet = new Set(item.stateSlugs);
        const matchingGames = allEuGames.filter(g => stateSet.has(g.stateSlug) && g.slug === item.targetSlug);
        for (const gameDoc of matchingGames) {
            const id = String(gameDoc._id);
            const list = byGame.get(id) || [];
            list.push({ gameDoc, item });
            byGame.set(id, list);
        }
    }

    await Promise.all(
        [...byGame.values()].map(async (entries) => {
            entries.sort((a, b) => a.item.drawDate.getTime() - b.item.drawDate.getTime());
            for (const { gameDoc, item } of entries) {
                const pbTokens = extractCleanBonusTokens(item.bonusBall);
                const didUpdate = await upsertGameAndResult(gameDoc, {
                    drawDate: item.drawDate,
                    numbers: item.numbers,
                    bonusBall: item.bonusBall || '',
                    powerBall: pbTokens.join(', '),
                    exactTimestamp: item.exactTimestamp
                });
                if (didUpdate) {
                    updatedCount++;
                    updatedGames.push(`${gameDoc.name} (${gameDoc.stateSlug.toUpperCase()})`);
                }
            }
        })
    );

    if (updatedCount > 0) {
        for (const st of ALL_EU_STATES) {
            try { revalidatePath(`/results/${st}`); } catch (_) {}
        }
        try { revalidatePath('/live-results'); } catch (_) {}
    }

    return {
        totalScraped: parsedItems.length,
        updatedCount,
        updatedGames
    };
}
