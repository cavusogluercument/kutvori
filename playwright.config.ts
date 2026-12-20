import {defineConfig} from '@playwright/test';
export default defineConfig({testDir:'e2e',use:{headless:true,viewport:{width:1280,height:860},baseURL:'http://127.0.0.1:1420',launchOptions:process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}},webServer:{command:'npm run dev',url:'http://127.0.0.1:1420',reuseExistingServer:true},workers:1});
