const express = require("express");
const path = require("path");
const fs = require("fs");
const multer = require("multer");

const app = express();

app.use(express.static("public"));
app.use("/view", express.static(path.join(__dirname, "view")));

app.use(express.json());

// Configure Multer for File Uploads
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        const uploadDir = path.join(__dirname, 'public', 'uploads');
        if (!fs.existsSync(uploadDir)) {
            fs.mkdirSync(uploadDir, { recursive: true });
        }
        cb(null, uploadDir);
    },
    filename: function (req, file, cb) {
        cb(null, Date.now() + '-' + file.originalname.replace(/\s+/g, '-'));
    }
});
const upload = multer({ storage: storage });

app.post('/api/upload', upload.fields([{ name: 'icon', maxCount: 1 }, { name: 'images', maxCount: 5 }]), (req, res) => {
    try {
        const responseData = { success: true };
        
        if (req.files && req.files['icon']) {
            responseData.iconUrl = `/uploads/${req.files['icon'][0].filename}`;
        }
        
        if (req.files && req.files['images']) {
            responseData.imageUrls = req.files['images'].map(f => `/uploads/${f.filename}`);
        }
        
        res.json(responseData);
    } catch (err) {
        res.status(500).json({ success: false, message: 'Error uploading files' });
    }
});

app.get("/api/software", (req, res) => {
    try {
        const data = fs.readFileSync("./data/software.json", "utf8");
        res.json(JSON.parse(data));
    } catch (err) {
        res.json([]);
    }
});

app.post("/api/software", (req, res) => {
    try {
        const dataPath = "./data/software.json";
        const data = JSON.parse(fs.readFileSync(dataPath, "utf8"));
        const newSoftware = req.body;
        // Generate a new ID
        const maxId = data.reduce((max, sw) => Math.max(max, sw.id || 0), 0);
        newSoftware.id = maxId + 1;
        data.push(newSoftware);
        fs.writeFileSync(dataPath, JSON.stringify(data, null, 2));
        res.json({ success: true, message: "Software added successfully", data: newSoftware });
    } catch (err) {
        res.status(500).json({ success: false, message: "Error adding software" });
    }
});

app.put("/api/software/:id", (req, res) => {
    try {
        const dataPath = "./data/software.json";
        const data = JSON.parse(fs.readFileSync(dataPath, "utf8"));
        const id = parseInt(req.params.id);
        const index = data.findIndex(sw => sw.id === id);
        
        if (index !== -1) {
            const updatedSoftware = { ...data[index], ...req.body, id }; // keep original id
            data[index] = updatedSoftware;
            fs.writeFileSync(dataPath, JSON.stringify(data, null, 2));
            res.json({ success: true, message: "Software updated successfully", data: updatedSoftware });
        } else {
            res.status(404).json({ success: false, message: "Software not found" });
        }
    } catch (err) {
        res.status(500).json({ success: false, message: "Error updating software" });
    }
});

app.delete("/api/software/:id", (req, res) => {
    try {
        const dataPath = "./data/software.json";
        let data = JSON.parse(fs.readFileSync(dataPath, "utf8"));
        const id = parseInt(req.params.id);
        const newData = data.filter(sw => sw.id !== id);
        
        if (newData.length !== data.length) {
            fs.writeFileSync(dataPath, JSON.stringify(newData, null, 2));
            res.json({ success: true, message: "Software deleted successfully" });
        } else {
            res.status(404).json({ success: false, message: "Software not found" });
        }
    } catch (err) {
        res.status(500).json({ success: false, message: "Error deleting software" });
    }
});

// Reviews API
app.get("/api/reviews", (req, res) => {
    try {
        const data = fs.readFileSync("./data/reviews.json", "utf8");
        res.json(JSON.parse(data));
    } catch (err) {
        res.json([]);
    }
});

app.post("/api/reviews/:id/like", (req, res) => {
    try {
        const dataPath = "./data/reviews.json";
        const data = JSON.parse(fs.readFileSync(dataPath, "utf8"));
        const id = parseInt(req.params.id);
        const index = data.findIndex(r => r.id === id);
        if (index !== -1) {
            data[index].upvotes = (data[index].upvotes || 0) + 1;
            fs.writeFileSync(dataPath, JSON.stringify(data, null, 2));
            res.json({ success: true, upvotes: data[index].upvotes });
        } else {
            res.status(404).json({ success: false, message: "Review not found" });
        }
    } catch (err) {
        res.status(500).json({ success: false, message: "Error" });
    }
});

app.post("/api/reviews/:id/dislike", (req, res) => {
    try {
        const dataPath = "./data/reviews.json";
        const data = JSON.parse(fs.readFileSync(dataPath, "utf8"));
        const id = parseInt(req.params.id);
        const index = data.findIndex(r => r.id === id);
        if (index !== -1) {
            data[index].downvotes = (data[index].downvotes || 0) + 1;
            fs.writeFileSync(dataPath, JSON.stringify(data, null, 2));
            res.json({ success: true, downvotes: data[index].downvotes });
        } else {
            res.status(404).json({ success: false, message: "Review not found" });
        }
    } catch (err) {
        res.status(500).json({ success: false, message: "Error" });
    }
});

app.delete("/api/reviews/:id", (req, res) => {
    try {
        const dataPath = "./data/reviews.json";
        let data = JSON.parse(fs.readFileSync(dataPath, "utf8"));
        const id = parseInt(req.params.id);
        const newData = data.filter(r => r.id !== id);
        
        if (newData.length !== data.length) {
            fs.writeFileSync(dataPath, JSON.stringify(newData, null, 2));
            res.json({ success: true, message: "Review deleted successfully" });
        } else {
            res.status(404).json({ success: false, message: "Review not found" });
        }
    } catch (err) {
        res.status(500).json({ success: false, message: "Error deleting review" });
    }
});

app.post("/api/reset-admin", (req, res) => {
    try {
        const softwarePath = "./data/software.json";
        const reviewsPath = "./data/reviews.json";
        const usersPath = "./data/users.json";
        
        // Overwrite with empty arrays
        fs.writeFileSync(softwarePath, JSON.stringify([], null, 2));
        fs.writeFileSync(reviewsPath, JSON.stringify([], null, 2));
        if (fs.existsSync(usersPath)) {
            fs.writeFileSync(usersPath, JSON.stringify([], null, 2));
        }
        
        res.json({ success: true, message: "Admin site data has been successfully reset." });
    } catch (err) {
        res.status(500).json({ success: false, message: "Error resetting admin site data." });
    }
});

app.get("/api/users", (req, res) => {
    try {
        const dataPath = "./data/users.json";
        if (!fs.existsSync(dataPath)) {
            fs.writeFileSync(dataPath, "[]");
        }
        const data = fs.readFileSync(dataPath, "utf8");
        res.json(JSON.parse(data));
    } catch (err) {
        res.json([]);
    }
});

app.post("/api/users", (req, res) => {
    try {
        const dataPath = "./data/users.json";
        if (!fs.existsSync(dataPath)) {
            fs.writeFileSync(dataPath, "[]");
        }
        const data = JSON.parse(fs.readFileSync(dataPath, "utf8"));
        const mobile = req.body.mobile;
        
        if (!mobile) {
            return res.status(400).json({ success: false, message: "Mobile number is required" });
        }
        
        // Check if user already exists
        const existingUser = data.find(u => u.mobile === mobile);
        if (!existingUser) {
            const newUser = {
                id: Date.now(),
                mobile: mobile,
                registeredAt: new Date().toISOString()
            };
            data.push(newUser);
            fs.writeFileSync(dataPath, JSON.stringify(data, null, 2));
            return res.json({ success: true, message: "User recorded", data: newUser });
        }
        
        res.json({ success: true, message: "User already exists", data: existingUser });
    } catch (err) {
        res.status(500).json({ success: false, message: "Error recording user" });
    }
});

app.delete("/api/users/:id", (req, res) => {
    try {
        const dataPath = "./data/users.json";
        if (!fs.existsSync(dataPath)) return res.status(404).json({ success: false, message: "No users found" });
        
        let data = JSON.parse(fs.readFileSync(dataPath, "utf8"));
        const id = parseInt(req.params.id);
        const newData = data.filter(u => u.id !== id);
        
        if (newData.length !== data.length) {
            fs.writeFileSync(dataPath, JSON.stringify(newData, null, 2));
            res.json({ success: true, message: "User deleted successfully" });
        } else {
            res.status(404).json({ success: false, message: "User not found" });
        }
    } catch (err) {
        res.status(500).json({ success: false, message: "Error deleting user" });
    }
});

app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "view", "user", "home.html"));
});

app.get("/all-software", (req, res) => {
    res.sendFile(path.join(__dirname, "view", "user", "all-software.html"));
});

app.get("/categories", (req, res) => {
    res.sendFile(path.join(__dirname, "view", "user", "categories.html"));
});

app.get("/orders", (req, res) => {
    res.sendFile(path.join(__dirname, "view", "user", "orders.html"));
});

app.get("/downloads", (req, res) => {
    res.sendFile(path.join(__dirname, "view", "user", "downloads.html"));
});

app.get("/licenses", (req, res) => {
    res.sendFile(path.join(__dirname, "view", "user", "licenses.html"));
});

app.get("/addresses", (req, res) => {
    res.sendFile(path.join(__dirname, "view", "user", "addresses.html"));
});

app.get("/payment-methods", (req, res) => {
    res.sendFile(path.join(__dirname, "view", "user", "payment-methods.html"));
});

app.get("/account-settings", (req, res) => {
    res.sendFile(path.join(__dirname, "view", "user", "account-settings.html"));
});

app.get("/support-tickets", (req, res) => {
    res.sendFile(path.join(__dirname, "view", "user", "support-tickets.html"));
});

app.get("/payment", (req, res) => {
    res.sendFile(path.join(__dirname, "view", "user", "payment.html"));
});

app.get("/contact", (req, res) => {
    res.sendFile(path.join(__dirname, "view", "user", "contact.html"));
});

app.get("/refund", (req, res) => {
    res.sendFile(path.join(__dirname, "view", "user", "refund.html"));
});

app.get("/privacy", (req, res) => {
    res.sendFile(path.join(__dirname, "view", "user", "privacy.html"));
});

app.get("/support", (req, res) => {
    res.sendFile(path.join(__dirname, "view", "user", "support.html"));
});

app.get("/product", (req, res) => {
    res.sendFile(path.join(__dirname, "view", "user", "product.html"));
});

app.get("/reviews", (req, res) => {
    res.sendFile(path.join(__dirname, "view", "user", "reviews.html"));
});

app.listen(3000, () => {
    console.log("Server Running");
});