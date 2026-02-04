const express = require('express');
const multer = require('multer');
const fs = require('fs-extra');
const path = require('path');
const { exec } = require('child_process');
const { v4: uuidv4 } = require('uuid');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.static(path.join(__dirname, 'public')));
app.use('/download', express.static(path.join(__dirname, 'output')));

const upload = multer({ dest: 'uploads/' });

const PORT = 3000;
const TEMPLATE_DIR = path.join(__dirname, 'android-template');
const BUILD_DIR = path.join(__dirname, 'builds');
const OUTPUT_DIR = path.join(__dirname, 'output');

fs.ensureDirSync(BUILD_DIR);
fs.ensureDirSync(OUTPUT_DIR);

app.post('/build', upload.single('icon'), async (req, res) => {
    const { appName, url } = req.body;
    const iconFile = req.file;

    if (!appName || !url) {
        return res.status(400).json({ error: 'App Name and URL are required' });
    }

    const buildId = uuidv4();
    const projectDir = path.join(BUILD_DIR, buildId);

    try {
        console.log(`[${buildId}] Starting build process...`);

        await fs.copy(TEMPLATE_DIR, projectDir);
        console.log(`[${buildId}] Template copied.`);

        const stringsPath = path.join(projectDir, 'app/src/main/res/values/strings.xml');
        let stringsContent = await fs.readFile(stringsPath, 'utf8');
        stringsContent = stringsContent.replace(
            /<string name="app_name">.*?<\/string>/,
            `<string name="app_name">${appName}</string>`
        );
        await fs.writeFile(stringsPath, stringsContent);
        console.log(`[${buildId}] App name updated.`);

        const mainActivityPath = path.join(projectDir, 'app/src/main/java/com/example/webviewapp/MainActivity.kt');
        let activityContent = await fs.readFile(mainActivityPath, 'utf8');
        activityContent = activityContent.replace(
            /webView.loadUrl\(".*?"\)/,
            `webView.loadUrl("${url}")`
        );
        await fs.writeFile(mainActivityPath, activityContent);
        console.log(`[${buildId}] URL updated.`);

        if (iconFile) {
            const targetIconPath = path.join(projectDir, 'app/src/main/res/mipmap-xxxhdpi/ic_launcher.webp');
            console.log(`[${buildId}] Icon upload received (Processing skipped in MVP to avoid image dependency complexity).`);
        }

        console.log(`[${buildId}] Running Gradle build...`);
        
        const gradlew = process.platform === 'win32' ? 'gradlew.bat' : './gradlew';
        const buildCommand = `${gradlew} assembleDebug`;

        exec(buildCommand, { cwd: projectDir }, async (error, stdout, stderr) => {
            if (error) {
                console.error(`[${buildId}] Build failed:`, stderr);
                return res.status(500).json({ error: 'Build failed', details: stderr });
            }

            console.log(`[${buildId}] Build successful!`);

            const apkSource = path.join(projectDir, 'app/build/outputs/apk/debug/app-debug.apk');
            const apkFilename = `${appName.replace(/\s+/g, '_')}_${buildId}.apk`;
            const apkDest = path.join(OUTPUT_DIR, apkFilename);

            if (await fs.pathExists(apkSource)) {
                await fs.move(apkSource, apkDest);
                
                await fs.remove(projectDir);

                res.json({
                    success: true,
                    downloadUrl: `/download/${apkFilename}`
                });
            } else {
                res.status(500).json({ error: 'APK file not found after build' });
            }
        });

    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Internal server error' });
    }
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
