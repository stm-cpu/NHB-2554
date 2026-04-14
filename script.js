<script type="module">
  // Import the functions you need from the SDKs
  import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
  import { getDatabase, ref, set, push, onValue } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-database.js";

  // 1. YOUR CONFIG HERE (Paste what you copied from Firebase Console)
  const firebaseConfig = {
    apiKey: "YOUR_API_KEY",
    authDomain: "your-project.firebaseapp.com",
    databaseURL: "https://your-project.firebaseio.com",
    projectId: "your-project",
    storageBucket: "your-project.appspot.com",
    messagingSenderId: "...",
    appId: "..."
  };

  // 2. Initialize Firebase
  const app = initializeApp(firebaseConfig);
  const db = getDatabase(app);

  // References to our "Tables"
  const inventoryRef = ref(db, 'inventory');
  const logsRef = ref(db, 'logs');

  // --- GLOBAL DATA ---
  let inventory = [];
  let logs = [];

  // 3. LIVE LISTENERS (This keeps all devices in sync)
  onValue(inventoryRef, (snapshot) => {
    const data = snapshot.val();
    inventory = data ? Object.values(data) : [];
    updateUI();
  });

  onValue(logsRef, (snapshot) => {
    const data = snapshot.val();
    logs = data ? Object.values(data) : [];
    updateUI();
  });

  // --- CORE FUNCTIONS ---
  window.processTransaction = function(type) {
    const formId = type === 'delivery' ? 'delivery-form' : 'borrow-form';
    const form = document.getElementById(formId);
    
    if (!form.checkValidity()) {
        alert("Please fill all required fields!");
        return;
    }

    const timestamp = new Date().toLocaleString();
    const dateOnly = new Date().toISOString().split('T')[0];
    let details = "";

    if (type === 'delivery') {
        const newItem = {
            courier: document.getElementById('del-courier').value,
            name: document.getElementById('del-item').value,
            serial: document.getElementById('del-serial').value,
            qty: parseInt(document.getElementById('del-qty').value),
            type: document.getElementById('del-type').value,
            status: document.getElementById('del-status').value,
            borrower: "Available"
        };
        
        // PUSH to Firebase
        push(inventoryRef, newItem);
        
        details = `Item: ${newItem.name}<br>SN: ${newItem.serial}<br>Qty: ${newItem.qty}`;
        push(logsRef, { type: 'delivery', date: dateOnly, time: timestamp, text: `Delivered: ${newItem.name} by ${newItem.courier}` });
    } 
    else {
        // Logic for Borrowing (Simplification: Adds a log entry)
        const bName = document.getElementById('bor-name').value;
        const bItem = document.getElementById('bor-item').value;
        const bQty = document.getElementById('bor-qty').value;

        details = `Borrower: ${bName}<br>Item: ${bItem}<br>Qty: ${bQty}`;
        push(logsRef, { type: 'borrow', date: dateOnly, time: timestamp, text: `Borrowed: ${bItem} by ${bName}` });
        
        document.getElementById('bor-total-qty').innerText = bQty;
    }

    showReceipt(details);
    form.reset();
  };

  // --- UI UPDATES (Same as before but pulling from Firebase) ---
  function updateUI() {
    const body = document.getElementById('inventory-body');
    body.innerHTML = inventory.map(i => `
        <tr>
            <td>${i.name}</td>
            <td>${i.serial}</td>
            <td>${i.qty}</td>
            <td>${i.status}</td>
            <td>${i.borrower}</td>
        </tr>
    `).join('');

    const recent = logs.slice(-5).reverse();
    document.getElementById('recent-logs').innerHTML = recent.map(l => `<p>• ${l.text}</p>`).join('');
  }

  // Make navigation functions global for the onclick handlers
  window.showSection = (id) => {
    document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
    document.getElementById(id).classList.add('active');
  };
</script>