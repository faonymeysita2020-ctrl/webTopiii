
const SUPABASE_URL = "https://coqmlmengwzkfrdrugrh.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_NjKFJVPCiefsEt0WNdfzCw_zGIY05ik";
let modeAuth = "login";
let penggunaAktif = null;
const AUTH_SESSION_KEY = "topistore-auth-session";

// DATA CADANGAN JIKA DATA SUPABASE BELUM TERSEDIA
const produkCadangan = [
    {
        id: 1,
        nama: "Topi Baseball Hitam",
        harga: 75000,
        gambar: "https://i.pinimg.com/1200x/e8/62/ce/e862ce8b8015a598cb6bccb5eac4adb0.jpg"
    },
    {
        id: 2,
        nama: "Topi Snapback",
        harga: 85000,
        gambar: "https://i.pinimg.com/736x/70/2a/bb/702abb497ee77b45f5ee268b7dded527.jpg"
    },
    {
        id: 3,
        nama: "Topi Trucker",
        harga: 65000,
        gambar: "https://i.pinimg.com/1200x/33/5e/36/335e36988e7549e44b16dbaa87beb223.jpg"
    },
    {
        id: 4,
        nama: "Topi Casual",
        harga: 70000,
        gambar: "https://i.pinimg.com/1200x/6f/26/c7/6f26c72dc42f655ee67aede3638aa1ed.jpg"
    },
    {
        id: 5,
        nama: "Topi Sport",
        harga: 90000,
        gambar: "https://i.pinimg.com/1200x/57/d5/52/57d5520c8a350564dbbe5d3c4e8068f8.jpg"
    },
    {
        id: 6,
        nama: "Topi Fashion",
        harga: 95000,
        gambar: "https://i.pinimg.com/736x/72/35/0d/72350d484c52a266c38485d845a930cb.jpg"
    }
];

let produk = [];

// KERANJANG
let keranjang = [];

// FORMAT RUPIAH
function formatRupiah(angka) {
    return new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        maximumFractionDigits: 0
    }).format(angka);
}

// TAMPILKAN PRODUK
async function muatProduk() {
    const container = document.getElementById("produk-container");
    container.innerHTML = "<p>Memuat produk dari Supabase...</p>";

    try {
        const response = await fetch(
            SUPABASE_URL + "/rest/v1/produk?select=id,nama,harga,gambar&order=id.asc",
            {
                headers: {
                    apikey: SUPABASE_PUBLISHABLE_KEY,
                    Authorization: "Bearer " + SUPABASE_PUBLISHABLE_KEY
                }
            }
        );

        if (!response.ok) {
            throw new Error("Status HTTP " + response.status);
        }

        const data = await response.json();
        produk = data || [];
    } catch (error) {
        console.error("Gagal mengambil produk:", error);
        container.innerHTML =
            "<p>Produk dari Supabase belum dapat dimuat. Pastikan tabel <strong>produk</strong> tersedia dan memiliki akses baca (RLS).</p>";
        produk = produkCadangan;
        tampilkanProduk();
        return;
    }

    if (produk.length === 0) {
        container.innerHTML =
            "<p>Belum ada produk di tabel Supabase <strong>produk</strong>.</p>";
        return;
    }

    tampilkanProduk();
}

function tampilkanProduk() {
    const container = document.getElementById("produk-container");
    const gambarCadangan = [
        "https://images.unsplash.com/photo-1521369909029-2afed882baee?w=900&auto=format&fit=crop",
        "https://images.unsplash.com/photo-1575428652377-a2d80e2277fc?w=900&auto=format&fit=crop",
        "https://images.unsplash.com/photo-1529958030586-3aae4ca485ff?w=900&auto=format&fit=crop",
        "https://images.unsplash.com/photo-1588850561407-ed78c282e89b?w=900&auto=format&fit=crop",
        "https://images.unsplash.com/photo-1534215754734-18e55d13e346?w=900&auto=format&fit=crop",
        "https://images.unsplash.com/photo-1588850561407-ed78c282e89b?w=900&auto=format&fit=crop"
    ];

    container.innerHTML = produk.map((item, index) => `
        <div class="produk-card">
            <img src="${item.gambar && !item.gambar.includes("i.pinimg.com") ? item.gambar : gambarCadangan[index % gambarCadangan.length]}"
                 alt="${item.nama}"
                 onerror="this.src='${gambarCadangan[index % gambarCadangan.length]}'">

            <div class="produk-info">
                <h3>${item.nama}</h3>
                <p class="harga">${formatRupiah(item.harga)}</p>

                <button class="add-cart"
                    onclick="tambahKeranjang(${item.id})">
                    + Tambah ke Keranjang
                </button>
            </div>
        </div>
    `).join("");
}

// TAMBAH KERANJANG
function tambahKeranjang(id) {
    const item = produk.find(p => p.id === id);

    const sudahAda = keranjang.find(p => p.id === id);

    if (sudahAda) {
        sudahAda.jumlah++;
    } else {
        keranjang.push({
            ...item,
            jumlah: 1
        });
    }

    tampilkanKeranjang();
    alert(item.nama + " berhasil ditambahkan!");
}

// TAMPILKAN KERANJANG
function tampilkanKeranjang() {
    const container = document.getElementById("cart-items");

    const totalItem = keranjang.reduce(
        (total, item) => total + item.jumlah, 0
    );

    document.getElementById("cart-count").textContent = totalItem;

    if (keranjang.length === 0) {
        container.innerHTML = "<p>Keranjang masih kosong.</p>";
    } else {
        container.innerHTML = keranjang.map(item => `
            <div class="cart-item">
                <div>
                    <strong>${item.nama}</strong>
                    <p>${formatRupiah(item.harga)} x ${item.jumlah}</p>
                </div>

                <div>
                    <button onclick="ubahJumlah(${item.id}, -1)">-</button>
                    ${item.jumlah}
                    <button onclick="ubahJumlah(${item.id}, 1)">+</button>
                    <button onclick="hapusKeranjang(${item.id})">🗑️</button>
                </div>
            </div>
        `).join("");
    }

    const total = keranjang.reduce(
        (jumlah, item) => jumlah + item.harga * item.jumlah, 0
    );

    document.getElementById("cart-total").textContent =
        formatRupiah(total);
}

// UBAH JUMLAH
function ubahJumlah(id, perubahan) {
    const item = keranjang.find(p => p.id === id);

    if (!item) return;

    item.jumlah += perubahan;

    if (item.jumlah <= 0) {
        hapusKeranjang(id);
    } else {
        tampilkanKeranjang();
    }
}

// HAPUS PRODUK
function hapusKeranjang(id) {
    keranjang = keranjang.filter(p => p.id !== id);
    tampilkanKeranjang();
}

// BUKA TUTUP KERANJANG
function toggleCart() {
    const overlay = document.getElementById("cart-overlay");

    overlay.style.display =
        overlay.style.display === "flex" ? "none" : "flex";
}

// CHECKOUT
async function checkout() {
    if (keranjang.length === 0) {
        alert("Keranjang masih kosong!");
        return;
    }

    const checkoutForm = document.getElementById("checkout-form");

    if (!checkoutForm.reportValidity()) {
        return;
    }

    const namaPemesan = document.getElementById("checkout-nama").value.trim();
    const alamat = document.getElementById("checkout-alamat").value.trim();
    const nomorHp = document.getElementById("checkout-hp").value.trim();

    if (!penggunaAktif) {
        alert("Silakan masuk atau daftar sebelum checkout.");
        bukaModalAuth("login");
        return;
    }

    const sesi = ambilSesiAuth();

    if (!sesi?.access_token) {
        alert("Sesi login sudah berakhir. Silakan masuk kembali.");
        bukaModalAuth("login");
        return;
    }

    const items = keranjang.map(item => ({
        produk_id: item.id,
        jumlah: item.jumlah
    }));

    try {
        const response = await fetch(
            SUPABASE_URL + "/rest/v1/rpc/buat_pesanan",
            {
                method: "POST",
                headers: {
                    apikey: SUPABASE_PUBLISHABLE_KEY,
                    Authorization: "Bearer " + sesi.access_token,
                    "Content-Type": "application/json",
                    Accept: "application/json"
                },
                body: JSON.stringify({
                    _items: items,
                    _nama_pemesan: namaPemesan,
                    _alamat: alamat,
                    _nomor_hp: nomorHp
                })
            }
        );

        const text = await response.text();
        let data = null;

        if (text) {
            try {
                data = JSON.parse(text);
            } catch (_error) {
                data = text;
            }
        }

        if (!response.ok) {
            const pesan = data?.message || data?.error || data?.msg ||
                "Pesanan gagal disimpan.";
            throw new Error(pesan);
        }

        const pesananId = typeof data === "string" ? data : data.id;
        const total = keranjang.reduce(
            (jumlah, item) => jumlah + item.harga * item.jumlah, 0
        );

        alert(
            "Pesanan berhasil dibuat!\n" +
            "Nomor pesanan: " + pesananId + "\n" +
            "Total pembayaran: " + formatRupiah(total) +
            "\nTerima kasih telah berbelanja di TOPISTORE."
        );

        keranjang = [];
        tampilkanKeranjang();
        document.getElementById("checkout-form").reset();
        toggleCart();
    } catch (error) {
        alert("Pesanan gagal disimpan: " + error.message);
    }
}

function bukaModalAuth(mode) {
    gantiModeAuth(mode);
    document.getElementById("auth-overlay").style.display = "flex";
    document.getElementById("auth-email").focus();
}

function tutupModalAuth() {
    document.getElementById("auth-overlay").style.display = "none";
    document.getElementById("auth-message").textContent = "";
}

function gantiModeAuth(mode) {
    modeAuth = mode;
    const adalahDaftar = mode === "daftar";

    document.getElementById("nama-group").hidden = !adalahDaftar;
    document.getElementById("tab-login").classList.toggle("active", !adalahDaftar);
    document.getElementById("tab-daftar").classList.toggle("active", adalahDaftar);
    document.getElementById("auth-submit").textContent =
        adalahDaftar ? "Daftar" : "Masuk";
    document.getElementById("auth-password").autocomplete =
        adalahDaftar ? "new-password" : "current-password";
    document.getElementById("auth-message").textContent = "";
}

function tampilkanPengguna(user) {
    penggunaAktif = user;
    const container = document.getElementById("auth-actions");

    if (!user) {
        container.innerHTML = `
            <button class="auth-button" data-auth-mode="login">Masuk</button>
            <button class="auth-button daftar-button" data-auth-mode="daftar">Daftar</button>
        `;
        return;
    }

    const nama = user.user_metadata?.nama ||
        user.email?.split("@")[0] ||
        "Pengguna";

    const namaPemesan = document.getElementById("checkout-nama");
    if (namaPemesan && !namaPemesan.value) {
        namaPemesan.value = nama;
    }

    container.innerHTML = `
        <button class="auth-button user-button" title="${nama}">
            Halo, ${nama}
        </button>
        <button class="auth-button" onclick="keluar()">Keluar</button>
    `;
}

async function keluar() {
    const sesi = ambilSesiAuth();

    if (sesi?.access_token) {
        await fetch(SUPABASE_URL + "/auth/v1/logout", {
            method: "POST",
            headers: {
                apikey: SUPABASE_PUBLISHABLE_KEY,
                Authorization: "Bearer " + sesi.access_token
            }
        }).catch(() => {});
    }

    localStorage.removeItem(AUTH_SESSION_KEY);
    tampilkanPengguna(null);
}

function ambilSesiAuth() {
    try {
        return JSON.parse(localStorage.getItem(AUTH_SESSION_KEY));
    } catch (_error) {
        return null;
    }
}

function simpanSesiAuth(data) {
    if (data?.access_token) {
        localStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(data));
    }
}

async function autentikasiAuth(endpoint, payload) {
    const response = await fetch(SUPABASE_URL + endpoint, {
        method: "POST",
        headers: {
            apikey: SUPABASE_PUBLISHABLE_KEY,
            Authorization: "Bearer " + SUPABASE_PUBLISHABLE_KEY,
            "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.msg || data.message || data.error_description || "Autentikasi gagal.");
    }

    return data;
}

async function muatSesiAuth() {
    const sesi = ambilSesiAuth();

    if (!sesi?.access_token) {
        tampilkanPengguna(null);
        return;
    }

    try {
        const response = await fetch(SUPABASE_URL + "/auth/v1/user", {
            headers: {
                apikey: SUPABASE_PUBLISHABLE_KEY,
                Authorization: "Bearer " + sesi.access_token
            }
        });

        if (!response.ok) {
            throw new Error("Sesi tidak valid.");
        }

        tampilkanPengguna(await response.json());
    } catch (_error) {
        localStorage.removeItem(AUTH_SESSION_KEY);
        tampilkanPengguna(null);
    }
}

document.getElementById("auth-form").addEventListener("submit", async function(event) {
    event.preventDefault();

    const submitButton = document.getElementById("auth-submit");
    const pesan = document.getElementById("auth-message");
    const email = document.getElementById("auth-email").value.trim();
    const password = document.getElementById("auth-password").value;
    const nama = document.getElementById("auth-nama").value.trim();

    pesan.textContent = "";
    submitButton.disabled = true;

    if (modeAuth === "daftar") {
        try {
            const data = await autentikasiAuth("/auth/v1/signup", {
                email,
                password,
                data: nama ? { nama } : {}
            });

            if (data.access_token) {
                simpanSesiAuth(data);
                tutupModalAuth();
                tampilkanPengguna(data.user);
            } else {
                pesan.textContent =
                    "Pendaftaran berhasil. Periksa email untuk mengonfirmasi akun.";
            }
        } catch (error) {
            pesan.textContent = error.message;
        }
    } else {
        try {
            const data = await autentikasiAuth(
                "/auth/v1/token?grant_type=password",
                { email, password }
            );
            simpanSesiAuth(data);
            tutupModalAuth();
            tampilkanPengguna(data.user);
        } catch (error) {
            pesan.textContent = error.message;
        }
    }

    submitButton.disabled = false;
});

// JALANKAN WEBSITE
document.addEventListener("click", function(event) {
    const authButton = event.target.closest("[data-auth-mode]");

    if (authButton) {
        bukaModalAuth(authButton.dataset.authMode);
    }
});

document.getElementById("auth-overlay").addEventListener("click", function(event) {
    if (event.target === this) {
        tutupModalAuth();
    }
});

document.addEventListener("keydown", function(event) {
    if (event.key === "Escape") {
        tutupModalAuth();
    }
});

muatSesiAuth();
muatProduk();
tampilkanKeranjang();
