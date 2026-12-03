
import "dotenv/config";

const BASE = "http://localhost:5000";
const results = [];

function log(name, status, message = "") {
    const passed = status === "PASS";
    results.push({ name, status });
    console.log(`${passed ? "✅ PASS" : "❌ FAIL"} | ${name} ${message}`);
}

async function request(name, path, options = {}, expected = 200) {
    try {
        const response = await fetch(`${BASE}${path}`, options);
        const text = await response.text();

        let data;
        try {
            data = JSON.parse(text);
        } catch {
            data = text;
        }

        if (response.status !== expected) {
            log(name, "FAIL", `Expected ${expected}, received ${response.status}`);
            console.log("Response:", data);
            throw new Error(`Test failed: ${name}`);
        }

        log(name, "PASS", `(${response.status})`);
        return data;
    } catch (error) {
        if (error.message.startsWith("Test failed:")) throw error;
        log(name, "FAIL", error.message);
        throw error;
    }
}

async function main() {
    console.log("\n🚀 COLLABSPHERE API TESTING\n");

    // 1. Root endpoint
    await request("Backend root", "/", {}, 200);

    // 2. Authentication
    const unique = Date.now();

    const user1 = {
        name: "CollabSphere Test Owner",
        email: `owner${unique}@example.com`,
        password: "TestPassword123!"
    };

    const user2 = {
        name: "CollabSphere Test Member",
        email: `member${unique}@example.com`,
        password: "TestPassword123!"
    };

    await request(
        "Register owner",
        "/api/auth/register",
        {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(user1)
        },
        201
    );

    await request(
        "Register second user",
        "/api/auth/register",
        {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(user2)
        },
        201
    );

    await request(
        "Reject duplicate registration",
        "/api/auth/register",
        {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(user1)
        },
        409
    );

    await request(
        "Reject login without credentials",
        "/api/auth/login",
        {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({})
        },
        400
    );

    await request(
        "Reject login with incorrect password",
        "/api/auth/login",
        {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                email: user1.email,
                password: "WrongPassword123!"
            })
        },
        401
    );

    const login = await request(
        "Login owner",
        "/api/auth/login",
        {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                email: user1.email,
                password: user1.password
            })
        },
        200
    );

    const token = login.token;

    if (!token) throw new Error("Login did not return a JWT token");

    const auth = { Authorization: `Bearer ${token}` };

    await request("Reject missing authentication token", "/api/auth/me", {}, 401);

    await request(
        "Get current user",
        "/api/auth/me",
        { headers: auth },
        200
    );

    // 3. Login second user and add as project member
    const secondLogin = await request(
        "Login second user",
        "/api/auth/login",
        {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                email: user2.email,
                password: user2.password
            })
        },
        200
    );

    // 4. Projects
    const projectData = await request(
        "Create project",
        "/api/projects",
        {
            method: "POST",
            headers: {
                ...auth,
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                name: "CollabSphere API Test Project",
                description: "Created automatically for API testing"
            })
        },
        201
    );

    const projectId = projectData.project?._id;

    if (!projectId) throw new Error("Project ID was not returned");

    const projectPath = `/api/projects/${projectId}`;

    await request("Get all my projects", "/api/projects", {
        headers: auth
    });

    await request("Get single project", projectPath, {
        headers: auth
    });

    await request(
        "Add project member",
        `${projectPath}/members`,
        {
            method: "POST",
            headers: {
                ...auth,
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ email: user2.email })
        },
        200
    );

    // 5. Notes
    const noteData = await request(
        "Create note",
        `${projectPath}/notes`,
        {
            method: "POST",
            headers: {
                ...auth,
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                title: "API Testing Note",
                content: "This is a test note for CollabSphere."
            })
        },
        201
    );

    const noteId = noteData.note?._id;

    if (!noteId) throw new Error("Note ID was not returned");

    const notePath = `${projectPath}/notes/${noteId}`;

    await request("Get project notes", `${projectPath}/notes`, {
        headers: auth
    });

    await request("Get single note", notePath, {
        headers: auth
    });

    await request(
        "Update note",
        notePath,
        {
            method: "PUT",
            headers: {
                ...auth,
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                title: "Updated API Testing Note",
                content: "The update endpoint works."
            })
        },
        200
    );

    // 6. File upload and preview
    const form = new FormData();

    form.append(
        "file",
        new Blob(["CollabSphere file upload test."], {
            type: "text/plain"
        }),
        "test-file.txt"
    );

    const fileData = await request(
        "Upload file",
        `${projectPath}/files`,
        {
            method: "POST",
            headers: auth,
            body: form
        },
        201
    );

    const fileId = fileData.file?.id;

    if (!fileId) throw new Error("File ID was not returned");

    await request("Get project files", `${projectPath}/files`, {
        headers: auth
    });

    const preview = await fetch(
        `${BASE}${projectPath}/files/${fileId}/preview`,
        { headers: auth }
    );

    if (!preview.ok) {
        log("Preview uploaded file", "FAIL", `(${preview.status})`);
        throw new Error("File preview failed");
    }

    const previewText = await preview.text();

    if (!previewText.includes("CollabSphere file upload test.")) {
        log("Preview uploaded file", "FAIL", "Content did not match");
        throw new Error("File preview content mismatch");
    }

    log("Preview uploaded file", "PASS", `(${preview.status})`);

    await request(
        "Delete uploaded file",
        `${projectPath}/files/${fileId}`,
        {
            method: "DELETE",
            headers: auth
        },
        200
    );

    // 7. Analytics and README
    await request(
        "Get project analytics",
        `${projectPath}/analytics`,
        { headers: auth }
    );

    await request(
        "Save project README",
        `${projectPath}/readme`,
        {
            method: "PATCH",
            headers: {
                ...auth,
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                readme: "# CollabSphere\nAPI testing project."
            })
        },
        200
    );

    // 8. Public sharing
    const sharing = await request(
        "Enable public sharing",
        `${projectPath}/sharing`,
        {
            method: "PATCH",
            headers: {
                ...auth,
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ isPublic: true })
        },
        200
    );

    const shareUrl = sharing.shareUrl;

    if (!shareUrl) throw new Error("Public share URL was not returned");

    await request("Get public project", shareUrl, {}, 200);

    await request(
        "Disable public sharing",
        `${projectPath}/sharing`,
        {
            method: "PATCH",
            headers: {
                ...auth,
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ isPublic: false })
        },
        200
    );

    // 9. Delete test note
    await request(
        "Delete test note",
        notePath,
        {
            method: "DELETE",
            headers: auth
        },
        200
    );

    // 10. Gemini AI
    if (!process.env.GEMINI_API_KEY) {
        console.log("\n⚠️ Gemini tests skipped: GEMINI_API_KEY is not configured.");
    } else {
        const geminiTests = [
            ["Explain code", "/api/gemini/explain", {
                text: "Explain this JavaScript function: function add(a, b) { return a + b; }"
            }],
            ["Generate documentation", "/api/gemini/docs", {
                text: "function add(a, b) { return a + b; }"
            }],
            ["Generate README", "/api/gemini/readme", {
                description: "A simple JavaScript calculator project."
            }],
            ["Explain note", "/api/gemini/notes/explain", {
                content: "This project uses Express.js to create backend APIs."
            }],
            ["Improve note", "/api/gemini/notes/improve", {
                content: "Our project is made using Node and Express."
            }]
        ];

        for (const [name, path, body] of geminiTests) {
            await request(
                name,
                path,
                {
                    method: "POST",
                    headers: {
                        ...auth,
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(body)
                },
                200
            );
        }
    }

    // Final report
    console.log("\n========== TEST SUMMARY ==========");

    const passed = results.filter(r => r.status === "PASS").length;
    const failed = results.filter(r => r.status === "FAIL").length;

    console.log(`Passed: ${passed}`);
    console.log(`Failed: ${failed}`);
    console.log(`Total: ${results.length}`);

    console.log("\nTesting completed.");
}

main().catch(error => {
    console.error("\n⛔ Testing stopped:", error.message);
    console.log("Fix the failed test before continuing.");
    process.exitCode = 1;
});
