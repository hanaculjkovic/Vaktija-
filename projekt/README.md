# Moja Vaktija 🕌
**Islamic Prayer Times — Serbia**

## 🚀 Deploy to GitHub Pages

1. Create a **public** GitHub repo (e.g. `vaktija`)
2. Upload ALL files keeping the folder structure (`css/`, `js/`, `data/`)
3. **Settings → Pages → Source: main / root → Save**
4. Live at: `https://YOUR_USERNAME.github.io/vaktija/`

> ⚠️ Make sure `.nojekyll` is uploaded (it prevents Jekyll from breaking the site).

## 📁 Structure
```
├── index.html       ← Landing
├── home.html        ← Prayer Times
├── zikr.html        ← Daily Dhikr
├── about.html       ← About Us
├── contact.html     ← Contact Form
├── success.html     ← Message Sent
├── login.html       ← Login
├── 404.html         ← Not Found
├── .nojekyll        ← GitHub Pages fix
├── LOGO1.png
├── css/style.css
├── js/main.js
├── js/translations.js
└── data/users.json
```

## 🔑 Demo Login
| Username | Password |
|---|---|
| `admin` | `admin` |
| `korisnik` | `password` |
Passwords are SHA-256 hashed in `data/users.json`.
