// Vercel Serverless Function: Live Sorafy APK Release & Repo Sync Proxy
const https = require('https');

const REPO_PATH = '/repos/Soradesu23/Sorafy-/releases/latest';
const FALLBACK_DATA = {
    name: 'Sorafy',
    tag: 'v0.1.14',
    apkName: 'sorafy-v0.1.14-release.apk',
    sizeMb: '48.1 MB',
    downloads: 7,
    downloadUrl: 'https://github.com/Soradesu23/Sorafy-/releases/download/v0.1.14/sorafy-v0.1.14-release.apk',
    repoUrl: 'https://github.com/Soradesu23/Sorafy-',
    releaseUrl: 'https://github.com/Soradesu23/Sorafy-/releases/latest',
    success: true
};

function fetchGitHubJson(path) {
    return new Promise((resolve) => {
        const req = https.request({
            hostname: 'api.github.com',
            path,
            method: 'GET',
            headers: {
                'User-Agent': 'Soradesu-Web-SorafySync',
                'Accept': 'application/vnd.github.v3+json'
            }
        }, (res) => {
            let data = '';
            res.on('data', (chunk) => { data += chunk; });
            res.on('end', () => {
                try {
                    resolve({ status: res.statusCode, data: JSON.parse(data) });
                } catch (e) {
                    resolve({ status: res.statusCode, data: null });
                }
            });
        });
        req.on('error', () => resolve({ status: 0, data: null }));
        req.end();
    });
}

module.exports = async (req, res) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Cache-Control', 'public, s-maxage=120, stale-while-revalidate=300');

    try {
        const rel = await fetchGitHubJson(REPO_PATH);
        if (rel.status === 200 && rel.data && rel.data.tag_name) {
            const assets = Array.isArray(rel.data.assets) ? rel.data.assets : [];
            const apkAsset = assets.find((a) => a.name && a.name.toLowerCase().endsWith('.apk')) || assets[0];

            const sizeMb = apkAsset && apkAsset.size
                ? (apkAsset.size / (1024 * 1024)).toFixed(1) + ' MB'
                : FALLBACK_DATA.sizeMb;

            return res.status(200).json({
                name: 'Sorafy',
                tag: rel.data.tag_name || FALLBACK_DATA.tag,
                apkName: (apkAsset && apkAsset.name) || FALLBACK_DATA.apkName,
                sizeMb,
                downloads: (apkAsset && typeof apkAsset.download_count === 'number') ? apkAsset.download_count : FALLBACK_DATA.downloads,
                downloadUrl: (apkAsset && apkAsset.browser_download_url) || FALLBACK_DATA.downloadUrl,
                repoUrl: FALLBACK_DATA.repoUrl,
                releaseUrl: rel.data.html_url || FALLBACK_DATA.releaseUrl,
                success: true
            });
        }

        return res.status(200).json({ ...FALLBACK_DATA, fallback: true });
    } catch (err) {
        return res.status(200).json({ ...FALLBACK_DATA, fallback: true });
    }
};
