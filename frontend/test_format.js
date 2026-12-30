import { translate as formatT } from './src/i18n/index.ts';

const tr_page_stats = formatT('tr', 'page_stats', { title: "Test", form_inventory: [1,2,3] });
const tr_crawling = formatT('tr', 'crawling', { current_url: "http://localhost/search", pages_crawled: 2 });

const en_page_stats = formatT('en', 'page_stats', { title: "Test", form_inventory: [] });
const en_crawling = formatT('en', 'crawling', { current_url: "http://localhost/search", pages_crawled: 2 });

console.log("TR page_stats:", tr_page_stats);
console.log("TR crawling:", tr_crawling);
console.log("EN page_stats:", en_page_stats);
console.log("EN crawling:", en_crawling);
