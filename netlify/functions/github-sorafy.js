// Netlify Serverless Function: Live Sorafy APK Release & Repo Sync Proxy
const sorafyHandler = require('../../api/github-sorafy.js');

exports.handler = async function() {
    let statusCode = 200;
    const headers = {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
        'Cache-Control': 'public, max-age=120'
    };
    let responseBody = {};

    const mockRes = {
        setHeader: (k, v) => { headers[k] = v; },
        status: (code) => {
            statusCode = code;
            return {
                json: (obj) => { responseBody = obj; }
            };
        }
    };

    await sorafyHandler({}, mockRes);
    return {
        statusCode,
        headers,
        body: JSON.stringify(responseBody)
    };
};
