        // Initialize Lucide Icons
        lucide.createIcons();

        // Navbar Scroll Effect
        window.addEventListener('scroll', () => {
            const navbar = document.getElementById('navbar');
            if (window.scrollY > 20) {
                navbar.classList.add('shadow-lg', 'shadow-slate-900/20');
            } else {
                navbar.classList.remove('shadow-lg', 'shadow-slate-900/20');
            }
        });

        // Simplified Intersection Observer for Vanilla JS Animations (Alternative to loading heavy Motion library)
        const observerOptions = {
            root: null,
            rootMargin: '0px',
            threshold: 0.1
        };

        const observer = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    if (entry.target.classList.contains('slide-up-element')) {
                        entry.target.style.transition = 'opacity 0.8s ease-out, transform 0.8s ease-out';
                        entry.target.style.opacity = '1';
                        entry.target.style.transform = 'translateY(0)';
                    } else if (entry.target.classList.contains('fade-in-element')) {
                        entry.target.style.transition = 'opacity 0.8s ease-out';
                        entry.target.style.opacity = '1';
                    }
                    observer.unobserve(entry.target);
                }
            });
        }, observerOptions);

        document.querySelectorAll('.slide-up-element, .fade-in-element').forEach(el => {
            observer.observe(el);
        });

        // Staggered animations for cards
        const cardObserver = new IntersectionObserver((entries, observer) => {
            let delay = 0;
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    setTimeout(() => {
                        entry.target.style.transition = 'opacity 0.6s ease-out, transform 0.6s ease-out';
                        entry.target.style.opacity = '1';
                        entry.target.style.transform = 'translateY(0)';
                    }, delay);
                    delay += 150; // stagger delay
                    observer.unobserve(entry.target);
                }
            });
        }, observerOptions);

        document.querySelectorAll('.stagger-card, .stagger-review').forEach(el => {
            el.style.transform = 'translateY(20px)';
            cardObserver.observe(el);
        });


        // Admin Logic
        let isAdmin = localStorage.getItem('greeve_admin') === '1';

        const adminLoginBtn = document.getElementById('adminLoginBtn');
        if(adminLoginBtn) {
            // Restore icon if already admin
            if (isAdmin) {
                adminLoginBtn.innerHTML = '<i data-lucide="unlock" class="w-4 h-4 text-emerald-500"></i>';
                lucide.createIcons();
                toggleAdminUI();
            }

            adminLoginBtn.addEventListener('click', () => {
                if(isAdmin) {
                    isAdmin = false;
                    localStorage.removeItem('greeve_admin');
                    alert('Keluar dari Mode Admin');
                    adminLoginBtn.innerHTML = '<i data-lucide="lock" class="w-4 h-4"></i>';
                    lucide.createIcons();
                    toggleAdminUI();
                    return;
                }

                const pass = prompt('Masukkan Password Admin:');
                if(pass === 'adminarul222') {
                    isAdmin = true;
                    localStorage.setItem('greeve_admin', '1');
                    alert('Berhasil masuk Mode Admin');
                    adminLoginBtn.innerHTML = '<i data-lucide="unlock" class="w-4 h-4 text-emerald-500"></i>';
                    lucide.createIcons();
                    toggleAdminUI();
                } else if(pass !== null) {
                    alert('Password salah!');
                }
            });
        }

        function toggleAdminUI() {
            const adminControls = document.querySelectorAll('.admin-control');
            const addProductBtn = document.getElementById('addProductBtn');
            
            if(isAdmin) {
                adminControls.forEach(el => el.classList.remove('hidden'));
                if(addProductBtn) addProductBtn.classList.remove('hidden');
            } else {
                adminControls.forEach(el => el.classList.add('hidden'));
                if(addProductBtn) addProductBtn.classList.add('hidden');
            }
        }

        let editingCard = null;
        let editingProductId = null;

        // ── Image File Upload & Preview ───────────────────────────────────
        const pImageFile = document.getElementById('pImageFile');
        if (pImageFile) {
            pImageFile.addEventListener('change', () => {
                const file = pImageFile.files[0];
                if (!file) return;

                if (file.size > 2 * 1024 * 1024) {
                    alert('Ukuran foto terlalu besar! Maksimal 2MB.');
                    pImageFile.value = '';
                    return;
                }

                const reader = new FileReader();
                reader.onload = (e) => {
                    const base64 = e.target.result;
                    document.getElementById('pImage').value = base64;
                    showImagePreview(base64);
                    document.getElementById('imageFileName').textContent = `✓ ${file.name}`;
                };
                reader.readAsDataURL(file);
            });
        }

        function showImagePreview(src) {
            const preview = document.getElementById('imagePreview');
            const placeholder = document.getElementById('imagePreviewPlaceholder');
            if (src) {
                preview.src = src;
                preview.classList.remove('hidden');
                if (placeholder) placeholder.classList.add('hidden');
            } else {
                preview.classList.add('hidden');
                preview.src = '';
                if (placeholder) placeholder.classList.remove('hidden');
            }
        }

        function clearImageInput() {
            if (pImageFile) pImageFile.value = '';
            document.getElementById('pImage').value = '';
            document.getElementById('imageFileName').textContent = '';
            showImagePreview(null);
        }

        // ── Product Storage ──────────────────────────────────────────────
        const DEFAULT_PRODUCTS = [
            { id: 1, name: 'Bibit Tomat Cherry Premium', price: 'Rp 45.000', img: 'assets/tomato_seedling_1778509223547.png', label: 'bestseller',
              desc: 'Tomat Cherry Premium (Sweet 100) dikurasi khusus untuk adaptasi tinggi di cuaca tropis. Tumbuh vigor dengan daya tahan sangat baik terhadap layu fusarium. Buahnya manis, renyah, dan sangat produktif dalam satu tandan.',
              features: ['Tumbuh cepat, daun sejati muncul dalam 7 hari', 'Daya tahan layu fusarium sangat tinggi', 'Produktivitas buah per tandan tinggi', 'Cocok untuk iklim tropis dan dataran rendah'],
              whatsapp: '6281234567890' },
            { id: 2, name: 'Bibit Cabe Rawit Unggul', price: 'Rp 35.000', img: 'assets/chili_seedling_1778509249693.png', label: 'none',
              desc: 'Bibit Cabe Rawit Unggul dengan akar kuat dan pertumbuhan vigorous. Cocok untuk penanaman di pot maupun lahan. Tahan terhadap cuaca panas ekstrem dan hama umum.',
              features: ['Akar kuat dan sistem perakaran baik', 'Tahan cuaca panas ekstrem', 'Produktif berbuah sepanjang tahun', 'Cocok untuk pot dan lahan terbuka'],
              whatsapp: '6281234567890' },
            { id: 3, name: 'Bibit Selada Hidroponik', price: 'Rp 25.000', img: 'assets/lettuce_seedling_1778509276512.png', label: 'baru',
              desc: 'Bibit Selada Hidroponik dengan sprout rate hampir 100%. Ideal untuk sistem NFT, DFT, maupun rakit apung. Tekstur daun renyah dan segar, siap panen dalam 30 hari.',
              features: ['Sprout rate hampir 100%', 'Cocok untuk semua sistem hidroponik', 'Panen dalam 30 hari setelah tanam', 'Tekstur renyah dan rasa segar alami'],
              whatsapp: '6281234567890' },
            { id: 4, name: 'Bibit Monstera Deliciosa', price: 'Rp 85.000', img: 'assets/monstera_seedling_1778509296568.png', label: 'none',
              desc: 'Monstera Deliciosa pilihan dengan pertumbuhan daun yang cepat pecah belah. Bibit berakar kuat, cocok untuk dekorasi indoor maupun outdoor. Tahan terhadap kondisi cahaya rendah.',
              features: ['Daun cepat pecah belah sempurna', 'Tahan cahaya rendah (indoor)', 'Pertumbuhan stabil dan kuat', 'Nilai estetika tinggi untuk dekorasi'],
              whatsapp: '6281234567890' }
        ];

        function getProducts() {
            const data = localStorage.getItem('greeve_products');
            if (!data) {
                localStorage.setItem('greeve_products', JSON.stringify(DEFAULT_PRODUCTS));
                return DEFAULT_PRODUCTS;
            }
            const saved = JSON.parse(data);
            // Migrate: if existing products don't have desc field, merge with defaults
            const needsMigration = saved.some(p => p.desc === undefined);
            if (needsMigration) {
                const migrated = saved.map(p => {
                    const def = DEFAULT_PRODUCTS.find(d => d.id === p.id);
                    return def ? { ...def, ...p, desc: p.desc || def.desc, features: p.features || def.features, whatsapp: p.whatsapp || def.whatsapp } : p;
                });
                localStorage.setItem('greeve_products', JSON.stringify(migrated));
                return migrated;
            }
            return saved;
        }

        function saveProducts(products) {
            localStorage.setItem('greeve_products', JSON.stringify(products));
        }

        function buildLabelHtml(label) {
            if (label === 'bestseller') return `<div class="absolute top-4 right-4 z-10 bg-orange-500 text-white text-xs font-bold px-3 py-1 rounded-full shadow-lg flex items-center gap-1 product-label"><i data-lucide="flame" class="w-3 h-3"></i> Best Seller</div>`;
            if (label === 'baru')       return `<div class="absolute top-4 right-4 z-10 bg-emerald-500 text-white text-xs font-bold px-3 py-1 rounded-full shadow-lg product-label">Baru</div>`;
            return '';
        }

        function buildCardHtml(p) {
            return `
                <div class="bg-slate-800 rounded-2xl overflow-hidden border border-slate-700/50 transition-all duration-300 transform hover:-translate-y-2 hover:shadow-[0_10px_30px_rgba(16,185,129,0.2)] hover:border-emerald-500/30 flex flex-col h-full relative">
                    <div class="absolute top-4 left-4 z-20 flex flex-col gap-2 admin-control hidden">
                        <button onclick="event.preventDefault(); window.editProduct(this)" class="bg-blue-500 p-2 rounded-full text-white hover:bg-blue-600 shadow-lg"><i data-lucide="edit" class="w-4 h-4"></i></button>
                        <button onclick="event.preventDefault(); window.deleteProduct(this)" class="bg-red-500 p-2 rounded-full text-white hover:bg-red-600 shadow-lg"><i data-lucide="trash" class="w-4 h-4"></i></button>
                    </div>
                    ${buildLabelHtml(p.label)}
                    <div class="aspect-square overflow-hidden relative bg-slate-900">
                        <img src="${p.img}" alt="${p.name}" class="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110">
                        <div class="absolute inset-0 bg-gradient-to-t from-slate-900/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-4">
                            <span class="text-emerald-400 font-medium text-sm flex items-center gap-1"><i data-lucide="eye" class="w-4 h-4"></i> Lihat Detail</span>
                        </div>
                    </div>
                    <div class="p-5 flex flex-col flex-grow">
                        <div class="flex justify-between items-start mb-2">
                            <h3 class="font-semibold text-lg text-white group-hover:text-emerald-400 transition-colors">${p.name}</h3>
                        </div>
                        <div class="mt-auto pt-4 flex items-center justify-between">
                            <span class="font-bold text-emerald-500 text-lg">${p.price}</span>
                            <div class="flex items-center text-orange-500 text-sm">
                                <i data-lucide="star" class="w-4 h-4 fill-current"></i>
                                <span class="ml-1 font-medium rating-display">0.0</span>
                            </div>
                        </div>
                    </div>
                </div>`;
        }

        function renderProducts() {
            const grid = document.getElementById('productGrid');
            if (!grid) return;
            const products = getProducts();
            grid.innerHTML = '';
            products.forEach(p => {
                const a = document.createElement('a');
                a.href = `product-detail.html?id=${p.id}`;
                a.className = 'group block stagger-card opacity-0';
                a.setAttribute('data-product-id', p.id);
                a.innerHTML = buildCardHtml(p);
                grid.appendChild(a);
            });
            lucide.createIcons();

            // Re-attach stagger observer for new cards
            document.querySelectorAll('.stagger-card').forEach(el => {
                el.style.transform = 'translateY(20px)';
                cardObserver.observe(el);
            });

            // Restore admin visibility if admin mode active
            if (isAdmin) {
                document.querySelectorAll('.admin-control').forEach(el => el.classList.remove('hidden'));
            }

            updateAllProductRatings();
        }

        // ── Delete ────────────────────────────────────────────────────────
        window.deleteProduct = function(btn) {
            if (!confirm('Apakah Anda yakin ingin menghapus produk ini? Tindakan ini permanen.')) return;
            const card = btn.closest('[data-product-id]');
            if (!card) return;
            const id = parseInt(card.getAttribute('data-product-id'));
            const products = getProducts().filter(p => p.id !== id);
            saveProducts(products);
            card.remove();
        }

        // ── Edit ──────────────────────────────────────────────────────────
        window.editProduct = function(btn) {
            editingCard = btn.closest('[data-product-id]');
            editingProductId = parseInt(editingCard.getAttribute('data-product-id'));
            const products = getProducts();
            const p = products.find(x => x.id === editingProductId);
            if (!p) return;

            document.getElementById('modalTitle').innerText = 'Edit Produk';
            document.getElementById('pName').value  = p.name;
            document.getElementById('pPrice').value = p.price;
            document.getElementById('pImage').value = p.img;
            document.getElementById('pLabel').value = p.label;
            document.getElementById('pDesc').value  = p.desc || '';
            document.getElementById('pFeatures').value = (p.features || []).join('\n');
            document.getElementById('pWhatsapp').value = p.whatsapp || '';
            // Show current image in preview
            showImagePreview(p.img);
            document.getElementById('imageFileName').textContent = 'Foto saat ini (pilih baru untuk mengganti)';
            if (pImageFile) pImageFile.value = '';
            document.getElementById('productModal').classList.remove('hidden');
        }

        // ── Add Button ────────────────────────────────────────────────────
        const addProductBtn = document.getElementById('addProductBtn');
        if(addProductBtn) {
            addProductBtn.addEventListener('click', () => {
                editingCard = null;
                editingProductId = null;
                document.getElementById('modalTitle').innerText = 'Tambah Produk';
                document.getElementById('pName').value  = '';
                document.getElementById('pPrice').value = 'Rp 0';
                document.getElementById('pLabel').value = 'none';
                document.getElementById('pDesc').value  = '';
                document.getElementById('pFeatures').value = '';
                document.getElementById('pWhatsapp').value = '';
                clearImageInput();
                document.getElementById('productModal').classList.remove('hidden');
            });
        }

        window.closeProductModal = function() {
            document.getElementById('productModal').classList.add('hidden');
            clearImageInput();
        }

        // ── Save (Add / Edit) ─────────────────────────────────────────────
        const saveProductBtn = document.getElementById('saveProductBtn');
        if(saveProductBtn) {
            saveProductBtn.addEventListener('click', () => {
                const name     = document.getElementById('pName').value.trim();
                const price    = document.getElementById('pPrice').value.trim();
                let   img      = document.getElementById('pImage').value.trim();
                const labelVal = document.getElementById('pLabel').value;
                const desc     = document.getElementById('pDesc').value.trim();
                const features = document.getElementById('pFeatures').value.split('\n').map(f => f.trim()).filter(f => f);
                const whatsapp = document.getElementById('pWhatsapp').value.trim();
                if (!name || !price) return alert('Nama dan harga produk wajib diisi!');
                // If editing and no new image selected, keep old image
                if (!img && editingProductId !== null) {
                    const existing = getProducts().find(p => p.id === editingProductId);
                    if (existing) img = existing.img;
                }
                if (!img) img = 'assets/tomato_seedling_1778509223547.png';

                const products = getProducts();

                if (editingProductId !== null) {
                    // Update existing
                    const idx = products.findIndex(p => p.id === editingProductId);
                    if (idx > -1) {
                        products[idx] = { ...products[idx], name, price, img, label: labelVal, desc, features, whatsapp };
                        saveProducts(products);
                        // Patch the card in DOM without full re-render
                        if (editingCard) {
                            editingCard.querySelector('a, .group.block').href = `product-detail.html?id=${products[idx].id}`;
                            editingCard.querySelector('h3').innerText = name;
                            editingCard.querySelector('.font-bold.text-emerald-500').innerText = price;
                            editingCard.querySelector('img').src = img;
                            const old = editingCard.querySelector('.product-label');
                            if (old) old.remove();
                            if (labelVal !== 'none') {
                                editingCard.firstElementChild.insertAdjacentHTML('beforeend', buildLabelHtml(labelVal));
                            }
                        }
                        lucide.createIcons();
                    }
                } else {
                    // Add new
                    const newId = Date.now();
                    products.push({ id: newId, name, price, img, label: labelVal, desc, features, whatsapp });
                    saveProducts(products);

                    const grid = document.getElementById('productGrid');
                    const a = document.createElement('a');
                    a.href = `product-detail.html?id=${newId}`;
                    a.className = 'group block opacity-100 transform translate-y-0';
                    a.setAttribute('data-product-id', newId);
                    a.innerHTML = buildCardHtml({ id: newId, name, price, img, label: labelVal });
                    grid.insertBefore(a, grid.firstChild);

                    // Show admin buttons on new card immediately
                    a.querySelectorAll('.admin-control').forEach(el => el.classList.remove('hidden'));
                    lucide.createIcons();
                }

                editingCard = null;
                editingProductId = null;
                window.closeProductModal();
                updateAllProductRatings();
            });
        }

        // Initial render
        renderProducts();

        // Update product ratings from localStorage
        window.updateAllProductRatings = function() {
            if (!localStorage.getItem('greeve_reviews')) {
                const ghostReviews = {
                    "Bibit Tomat Cherry Premium": [
                        { name: "Dewi Lestari", rating: 5, text: "Pertumbuhannya sangat cepat, dalam seminggu sudah terlihat daun sejatinya. Kualitas juara!", date: new Date().toISOString() },
                        { name: "Budi Santoso", rating: 4, text: "Pengiriman cepat, bibit aman. Tinggal nunggu berbuah.", date: new Date().toISOString() }
                    ],
                    "Bibit Selada Hidroponik": [
                        { name: "Andi Wijaya", rating: 5, text: "Semai selada gampang banget pakai bibit ini. Sprout rate hampir 100%.", date: new Date().toISOString() },
                        { name: "Rina Marlina", rating: 5, text: "Super segar dan panen melimpah, mantap!", date: new Date().toISOString() }
                    ],
                    "Bibit Cabe Rawit Unggul": [
                        { name: "Eko Prasetyo", rating: 4, text: "Tumbuh kuat, akarnya sehat. Harga sesuai dengan kualitas.", date: new Date().toISOString() }
                    ],
                    "Bibit Monstera Deliciosa": [
                        { name: "Dina Fitria", rating: 5, text: "Daunnya cepat pecah belah, pertumbuhannya sangat baik. Recommended seller!", date: new Date().toISOString() }
                    ]
                };
                localStorage.setItem('greeve_reviews', JSON.stringify(ghostReviews));
            }

            const data = localStorage.getItem('greeve_reviews');
            let reviewsObj = data ? JSON.parse(data) : {};
            
            // Migrate old name if exists
            if(reviewsObj["Bibit Cabai Rawit Setan"]) {
                reviewsObj["Bibit Cabe Rawit Unggul"] = reviewsObj["Bibit Cabai Rawit Setan"];
                delete reviewsObj["Bibit Cabai Rawit Setan"];
                localStorage.setItem('greeve_reviews', JSON.stringify(reviewsObj));
            }

            const cards = document.querySelectorAll('.group.block');
            cards.forEach(card => {
                const nameEl = card.querySelector('h3');
                const ratingContainer = card.querySelector('.text-orange-500.text-sm');
                if(!nameEl || !ratingContainer) return;

                const name = nameEl.innerText.trim();
                const list = reviewsObj[name] || [];
                
                if(list.length > 0) {
                    const avg = list.reduce((sum, r) => sum + r.rating, 0) / list.length;
                    
                    let starsHtml = '<i data-lucide="star" class="w-4 h-4 fill-current"></i>';
                    starsHtml += `<span class="ml-1 font-medium rating-display">${avg.toFixed(1)}</span>`;
                    ratingContainer.innerHTML = starsHtml;
                } else {
                    const ratingDisplay = ratingContainer.querySelector('.rating-display');
                    if(ratingDisplay) {
                        ratingDisplay.innerText = "0.0";
                    }
                }
            });
            lucide.createIcons();
        }
        // (updateAllProductRatings is called inside renderProducts())
