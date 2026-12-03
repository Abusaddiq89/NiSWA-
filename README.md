<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Nigerlites Spoken Word Artists</title>
<style>
  *{margin:0;padding:0;box-sizing:border-box;font-family:'Segoe UI',sans-serif}
  body{background:#0f0f0f;color:#fff}
  header{background:linear-gradient(135deg,#ff6b00,#ff2d55);padding:20px;text-align:center}
  header h1{font-size:26px}
  header p{opacity:.9;font-size:14px}
  nav{display:flex;justify-content:space-around;background:#1a1a1a;padding:12px;position:sticky;top:0;z-index:10}
  nav button{background:none;border:none;color:#fff;font-weight:bold;cursor:pointer;font-size:15px}
  nav button.active{color:#ff6b00}
  .page{display:none;padding:20px}
  .page.active{display:block}
  .card{background:#1e1e1e;border-radius:14px;padding:16px;margin-bottom:15px}
  .card img{width:100%;border-radius:10px;height:180px;object-fit:cover}
  .card h3{margin:10px 0 5px}
  .card p{color:#ccc;font-size:14px;line-height:1.5}
  .btn{display:inline-block;background:#ff6b00;color:#fff;padding:10px 16px;border-radius:20px;text-decoration:none;margin-top:10px;font-weight:bold;border:none;cursor:pointer}
  .btn-outline{background:transparent;border:1px solid #ff6b00}
  input,textarea,select{width:100%;padding:12px;margin:8px 0;border-radius:10px;border:none;background:#2a2a2a;color:#fff}
  .poet{display:flex;gap:12px;align-items:center;background:#1e1e1e;padding:12px;border-radius:12px;margin-bottom:10px}
  .avatar{width:55px;height:55px;border-radius:50%;background:#ff6b00;display:flex;align-items:center;justify-content:center;font-size:24px;font-weight:bold}
  .badge{background:#ff2d55;padding:3px 8px;border-radius:10px;font-size:11px}
  .audio-player{background:#2a2a2a;padding:12px;border-radius:12px;margin-top:10px}
  footer{text-align:center;padding:20px;color:#888;font-size:13px}
</style>
</head>
<body> 

<header>
  <h1>🎤 NIGERLITES</h1>
  <p>Spoken Word Artists • Niger State • Nigeria</p>
  <p>Where Words Breathe & Stories Live</p>
</header>

<nav>
  <button class="active" onclick="showPage('home',this)">Home</button>
  <button onclick="showPage('poets',this)">Poets</button>
  <button onclick="showPage('perform',this)">Performances</button>
  <button onclick="showPage('events',this)">Events</button>
  <button onclick="showPage('join',this)">Join Us</button>
</nav>

<!-- HOME -->
<div id="home" class="page active">
  <div class="card">
    <img src="https://images.unsplash.com/photo-1475721027785-f74eccf877e2?w=800" alt="Stage">
    <h3>Welcome to Nigerlites</h3>
    <p>We are a community of poets, storytellers and performers from Niger State, using spoken word to speak truth, heal hearts and inspire change.</p>
    <button class="btn" onclick="showPage('perform',null)">▶ Watch Performances</button>
  </div>

  <h3>🔥 Trending Poem</h3>
  <div class="card">
    <h3
