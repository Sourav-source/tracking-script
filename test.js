async function loadCustomScript() {


    try {
        // const module = await import("https://dummy-test-123.netlify.app/script.js");
        const module = await import("./src/app.js");
        // const module = await import("./dist-0/bundle.js");
        // const handleEvent = module.callInfoDataFunction;
        // console.log('callInfoDataFunction ', handleEvent)

    } catch (error) {
        console.log("Error loading module:", error);
    }
}

loadCustomScript();