        // Initialize Lucide Icons
        lucide.createIcons();

        // ── Admin Mode (shared with main page via localStorage) ──────────────
        let isAdmin = localStorage.getItem('greeve_admin') === '1';

        function applyAdminUI() {
            const adminControls = document.querySelectorAll('.admin-control');
            if (isAdmin) {
                adminControls.forEach(el => el.classList.remove('hidden'));
            } else {
                adminControls.forEach(el => el.classList.add('hidden'));
            }
        }

        // Listen for admin state changes from other tabs/pages
        window.addEventListener('storage', e => {
            if (e.key === 'greeve_admin') {
                isAdmin = e.newValue === '1';
                renderReviews();
                applyAdminUI();
            }
        });

        // Navbar Scroll Effect
        window.addEventListener('scroll', () => {
            const navbar = document.getElementById('navbar');
            if (window.scrollY > 20) {
                navbar.classList.add('shadow-lg', 'shadow-slate-900/20');
            } else {
                navbar.classList.remove('shadow-lg', 'shadow-slate-900/20');
            }
        });

        // Simple Image Zoom Logic
        const zoomBox = document.getElementById('zoomBox');
        const mainImage = document.getElementById('mainImage');

        if(zoomBox && mainImage) {
            zoomBox.addEventListener('mousemove', (e) => {
                const { left, top, width, height } = zoomBox.getBoundingClientRect();
                const x = (e.clientX - left) / width;
                const y = (e.clientY - top) / height;
                mainImage.style.transformOrigin = `${x * 100}% ${y * 100}%`;
            });
            zoomBox.addEventListener('mouseleave', () => {
                mainImage.style.transformOrigin = 'center center';
            });
        }

        // ── Load product from localStorage by URL ?id= ───────────────────
        const urlParams = new URLSearchParams(window.location.search);
        const productId = urlParams.get('id') ? parseInt(urlParams.get('id')) : null;

        const allProducts = JSON.parse(localStorage.getItem('greeve_products') || '[]');
        const DEFAULT_PRODUCT = {
            id: 1, name: 'Bibit Tomat Cherry Premium', price: 'Rp 45.000',
            img: 'assets/tomato_seedling_1778509223547.png', label: 'bestseller',
            desc: 'Tomat Cherry Premium (Sweet 100) dikurasi khusus untuk adaptasi tinggi di cuaca tropis.',
            features: ['Tumbuh cepat, daun sejati muncul dalam 7 hari', 'Daya tahan layu fusarium sangat tinggi'],
            whatsapp: '6281234567890'
        };

        const product = productId
            ? (allProducts.find(p => p.id === productId) || DEFAULT_PRODUCT)
            : (allProducts[0] || DEFAULT_PRODUCT);

        // Populate page elements
        document.title = `${product.name} - Greeve`;
        document.getElementById('pageTitle') && (document.getElementById('pageTitle').textContent = `${product.name} - Greeve`);
        document.getElementById('pageDesc') && document.getElementById('pageDesc').setAttribute('content', product.desc || '');
        document.getElementById('breadcrumbName').textContent = product.name;
        document.getElementById('productName').textContent = product.name;
        document.getElementById('productPrice').textContent = product.price;
        document.getElementById('productDesc').textContent = product.desc || '-';

        // Image & Gallery Thumbnails
        function renderGallery() {
            if (mainImage) { mainImage.src = product.img; mainImage.alt = product.name; }
            
            const thumbContainer = document.getElementById('thumbContainer');
            if (!thumbContainer) return;

            let html = '';
            
            // First thumbnail is always the main image
            html += `
                <div class="relative group/thumb cursor-pointer aspect-square rounded-lg bg-slate-800 border-2 border-emerald-500 overflow-hidden" onclick="document.getElementById('mainImage').src = '${product.img}'">
                    <img src="${product.img}" class="w-full h-full object-cover" alt="Main Thumbnail">
                </div>
            `;

            // Extra gallery images
            const gallery = product.gallery || [];
            gallery.forEach((base64, index) => {
                html += `
                    <div class="relative group/thumb cursor-pointer aspect-square rounded-lg bg-slate-800 border border-slate-700 overflow-hidden hover:border-slate-500 transition-colors" onclick="document.getElementById('mainImage').src = '${base64}'">
                        <img src="${base64}" class="w-full h-full object-cover opacity-80 hover:opacity-100 transition-opacity" alt="Gallery ${index+1}">
                        <button class="admin-control hidden absolute top-1 right-1 z-10 bg-red-500 hover:bg-red-600 text-white p-1 rounded-full shadow transition-colors" title="Hapus Foto" onclick="event.stopPropagation(); deleteGalleryImage(${index})">
                            <i data-lucide="x" class="w-3 h-3"></i>
                        </button>
                    </div>
                `;
            });

            // Add Photo Button (admin only)
            html += `
                <div class="admin-control hidden cursor-pointer aspect-square rounded-lg bg-slate-800/50 border border-dashed border-slate-600 hover:border-emerald-500 hover:bg-slate-800 transition-all flex flex-col items-center justify-center text-slate-400 hover:text-emerald-400" onclick="document.getElementById('galleryImageUpload').click()" title="Tambah Foto Lain">
                    <i data-lucide="plus" class="w-6 h-6 mb-1"></i>
                    <span class="text-[10px] font-medium mt-1">Tambah</span>
                </div>
            `;

            thumbContainer.innerHTML = html;
            lucide.createIcons();
            applyAdminUI();
        }

        window.deleteGalleryImage = function(idx) {
            if (!confirm('Hapus foto tambahan ini?')) return;
            product.gallery.splice(idx, 1);
            saveProductToLocal();
            renderGallery();
        };

        function saveProductToLocal() {
            const allProds = JSON.parse(localStorage.getItem('greeve_products') || '[]');
            const idx = allProds.findIndex(p => p.id === product.id);
            if (idx > -1) {
                allProds[idx] = product;
            } else {
                allProds.push(product);
            }
            localStorage.setItem('greeve_products', JSON.stringify(allProds));
        }

        renderGallery();

        // Label badge
        const labelBadge = document.getElementById('labelBadge');
        if (labelBadge) {
            if (product.label === 'bestseller') {
                labelBadge.classList.remove('hidden');
                labelBadge.classList.add('bg-orange-500/10', 'border-orange-500/20', 'text-orange-500');
                document.getElementById('labelText').textContent = 'Best Seller Bulan Ini';
            } else if (product.label === 'baru') {
                labelBadge.classList.remove('hidden');
                labelBadge.classList.add('bg-emerald-500/10', 'border-emerald-500/20', 'text-emerald-500');
                document.getElementById('labelText').textContent = 'Produk Baru';
            }
        }

        // Features list
        const featList = document.getElementById('productFeatures');
        if (featList && product.features && product.features.length > 0) {
            featList.innerHTML = product.features.map(f => `
                <li class="flex items-start gap-3 text-slate-300">
                    <i data-lucide="check-circle" class="w-5 h-5 text-emerald-400 flex-shrink-0 mt-0.5"></i>
                    <span>${f}</span>
                </li>`).join('');
        }

        // WhatsApp button
        const waBtn = document.getElementById('waBtn');
        if (waBtn) {
            const waNum = product.whatsapp || '6281234567890';
            const waMsg = encodeURIComponent(`Halo Greeve, saya tertarik dengan ${product.name} ini. Apakah stoknya masih ada?`);
            waBtn.href = `https://wa.me/${waNum}?text=${waMsg}`;
        }

        lucide.createIcons();

        // Reviews Logic
        const productName = product.name; // Dynamic product identifier
        
        function getReviews() {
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
                    "Bibit Cabai Rawit Setan": [
                        { name: "Eko Prasetyo", rating: 4, text: "Tumbuh kuat, akarnya sehat. Harga sesuai dengan kualitas.", date: new Date().toISOString() }
                    ],
                    "Bibit Monstera Deliciosa": [
                        { name: "Dina Fitria", rating: 5, text: "Daunnya cepat pecah belah, pertumbuhannya sangat baik. Recommended seller!", date: new Date().toISOString() }
                    ]
                };
                localStorage.setItem('greeve_reviews', JSON.stringify(ghostReviews));
            }

            const data = localStorage.getItem('greeve_reviews');
            return data ? JSON.parse(data) : {};
        }

        function saveReview(review) {
            const reviews = getReviews();
            if(!reviews[productName]) reviews[productName] = [];
            reviews[productName].push(review);
            localStorage.setItem('greeve_reviews', JSON.stringify(reviews));
            renderReviews();
            updateProductAverage();
        }

        function renderReviews() {
            const reviewsObj = getReviews();
            const list = reviewsObj[productName] || [];
            const container = document.getElementById('reviewsList');
            
            if(!container) return;

            if(list.length === 0) {
                container.innerHTML = '<p id="noReviewsMsg" class="text-slate-400 italic">Belum ada ulasan untuk produk ini. Jadilah yang pertama!</p>';
                return;
            }

            container.innerHTML = '';
            // Show newest first; keep track of index for deletion
            [...list].reverse().forEach((r, reversedIdx) => {
                const originalIdx = list.length - 1 - reversedIdx; // index in original array
                let starsHtml = '';
                for(let i=1; i<=5; i++) {
                    if(i <= r.rating) {
                        starsHtml += '<i data-lucide="star" class="w-4 h-4 fill-current text-orange-500"></i>';
                    } else if(i - 0.5 <= r.rating) {
                        starsHtml += '<i data-lucide="star-half" class="w-4 h-4 fill-current text-orange-500"></i>';
                    } else {
                        starsHtml += '<i data-lucide="star" class="w-4 h-4 text-orange-500"></i>';
                    }
                }

                container.innerHTML += `
                    <div class="bg-slate-800 rounded-xl p-6 border border-slate-700 relative">
                        <button class="admin-control hidden absolute top-3 right-3 z-10 bg-red-500 hover:bg-red-600 text-white p-1.5 rounded-full shadow-lg transition-colors" title="Hapus Komentar" onclick="deleteProductReview(${originalIdx})">
                            <i data-lucide="trash" class="w-3.5 h-3.5"></i>
                        </button>
                        <div class="flex justify-between items-start mb-3">
                            <div class="flex items-center gap-3">
                                <div class="w-10 h-10 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-500 font-bold">
                                    ${r.name.charAt(0).toUpperCase()}
                                </div>
                                <div>
                                    <h4 class="text-white font-medium">${r.name}</h4>
                                    <div class="flex items-center mt-1 gap-0.5">
                                        ${starsHtml}
                                    </div>
                                </div>
                            </div>
                        </div>
                        <p class="text-slate-300 text-sm leading-relaxed">${r.text}</p>
                    </div>
                `;
            });
            lucide.createIcons();
            applyAdminUI();
        }

        function updateProductAverage() {
            const reviewsObj = getReviews();
            const list = reviewsObj[productName] || [];
            
            const starContainer = document.getElementById('productAvgStars');
            if(!starContainer) return;
            
            let avg = 0;

            if(list.length > 0) {
                avg = list.reduce((sum, r) => sum + r.rating, 0) / list.length;
            }

            // Update stars
            let starsHtml = '';
            for(let i=1; i<=5; i++) {
                if(i <= avg) {
                    starsHtml += '<i data-lucide="star" class="w-5 h-5 fill-current"></i>';
                } else if(i - 0.5 <= avg) {
                    starsHtml += '<i data-lucide="star-half" class="w-5 h-5 fill-current text-orange-500"></i>';
                } else {
                    starsHtml += '<i data-lucide="star" class="w-5 h-5"></i>';
                }
            }
            starsHtml += `<span class="ml-2 font-medium text-slate-300" id="avgRatingDisplay">${list.length > 0 ? avg.toFixed(1) : '0.0'} (${list.length} Ulasan)</span>`;
            starContainer.innerHTML = starsHtml;
            lucide.createIcons();
        }

        // Star Rating UI with Event Delegation
        const rStarContainer = document.getElementById('rStarRating');
        const rRatingValue = document.getElementById('rRatingValue');
        
        if (rStarContainer) {
            const updateRStars = (rating) => {
                let needsUpdate = false;
                const currentStars = rStarContainer.querySelectorAll('.r-star-btn');
                currentStars.forEach(b => {
                    const bRating = parseInt(b.getAttribute('data-rating'));
                    let desiredIcon = 'star';
                    let desiredClasses = ['text-slate-600'];
                    
                    if (bRating <= rating) {
                        desiredIcon = 'star';
                        desiredClasses = ['text-orange-500', 'fill-current'];
                    } else if (bRating - 0.5 === rating) {
                        desiredIcon = 'star-half';
                        desiredClasses = ['text-orange-500', 'fill-current'];
                    }
                    
                    if (b.getAttribute('data-lucide') !== desiredIcon) {
                        const newI = document.createElement('i');
                        newI.setAttribute('data-lucide', desiredIcon);
                        newI.setAttribute('data-rating', bRating);
                        newI.className = `w-6 h-6 cursor-pointer transition-colors hover:text-orange-500 r-star-btn ${desiredClasses.join(' ')}`;
                        b.replaceWith(newI);
                        needsUpdate = true;
                    } else {
                        if (desiredClasses.includes('fill-current')) {
                            b.classList.remove('text-slate-600');
                            b.classList.add('text-orange-500', 'fill-current');
                        } else {
                            b.classList.remove('text-orange-500', 'fill-current');
                            b.classList.add('text-slate-600');
                        }
                    }
                });
                
                if (needsUpdate) {
                    lucide.createIcons();
                }
            };

            rStarContainer.addEventListener('mousemove', (e) => {
                const btn = e.target.closest('.r-star-btn');
                if (!btn) return;
                const rect = btn.getBoundingClientRect();
                const isHalf = (e.clientX - rect.left) < (rect.width / 2);
                const baseRating = parseInt(btn.getAttribute('data-rating'));
                const hoverRating = isHalf ? baseRating - 0.5 : baseRating;
                updateRStars(hoverRating);
            });

            rStarContainer.addEventListener('click', (e) => {
                const btn = e.target.closest('.r-star-btn');
                if (!btn) return;
                const rect = btn.getBoundingClientRect();
                const isHalf = (e.clientX - rect.left) < (rect.width / 2);
                const baseRating = parseInt(btn.getAttribute('data-rating'));
                const rating = isHalf ? baseRating - 0.5 : baseRating;
                if(rRatingValue) rRatingValue.value = rating;
                updateRStars(rating);
            });

            rStarContainer.addEventListener('mouseleave', () => {
                const currentRating = parseFloat(rRatingValue ? rRatingValue.value : 0) || 0;
                updateRStars(currentRating);
            });
        }

        // Form Submit
        const productReviewForm = document.getElementById('productReviewForm');
        if(productReviewForm) {
            productReviewForm.addEventListener('submit', (e) => {
                e.preventDefault();
                const rating = parseFloat(rRatingValue.value);
                if(!rating) return alert('Silakan pilih rating bintang!');

                const review = {
                    name: document.getElementById('rName').value,
                    rating: rating,
                    text: document.getElementById('rText').value,
                    date: new Date().toISOString()
                };

                saveReview(review);
                e.target.reset();
                rRatingValue.value = '';
                document.querySelectorAll('.r-star-btn').forEach(b => {
                    b.classList.add('text-slate-600');
                    b.classList.remove('text-orange-500', 'fill-current');
                    if(b.getAttribute('data-lucide') !== 'star') {
                        b.setAttribute('data-lucide', 'star');
                    }
                });
                lucide.createIcons();
            });
        }

        // Initial render
        renderReviews();
        updateProductAverage();

        // ── Delete Product Review (admin only) ────────────────────────────────
        window.deleteProductReview = function(idx) {
            if (!confirm('Hapus komentar ini?')) return;
            const reviewsObj = getReviews();
            const list = reviewsObj[productName] || [];
            list.splice(idx, 1);
            reviewsObj[productName] = list;
            localStorage.setItem('greeve_reviews', JSON.stringify(reviewsObj));
            renderReviews();
            updateProductAverage();
        };

        // ── Admin Login Button (product-detail page) ──────────────────────────
        const adminLoginBtn = document.getElementById('adminLoginBtn');
        if (adminLoginBtn) {
            // Restore icon state
            if (isAdmin) {
                adminLoginBtn.innerHTML = '<i data-lucide="unlock" class="w-4 h-4 text-emerald-500"></i>';
                lucide.createIcons();
                applyAdminUI();
            }

            adminLoginBtn.addEventListener('click', () => {
                if (isAdmin) {
                    isAdmin = false;
                    localStorage.removeItem('greeve_admin');
                    alert('Keluar dari Mode Admin');
                    adminLoginBtn.innerHTML = '<i data-lucide="lock" class="w-4 h-4"></i>';
                    lucide.createIcons();
                    renderReviews();
                    applyAdminUI();
                    return;
                }

                const pass = prompt('Masukkan Password Admin:');
                if (pass === 'adminarul222') {
                    isAdmin = true;
                    localStorage.setItem('greeve_admin', '1');
                    alert('Berhasil masuk Mode Admin');
                    adminLoginBtn.innerHTML = '<i data-lucide="unlock" class="w-4 h-4 text-emerald-500"></i>';
                    lucide.createIcons();
                    renderReviews();
                    applyAdminUI();
                } else if (pass !== null) {
                    alert('Password salah!');
                }
            });
        }

        // ── Admin: Ganti Foto Produk Utama ──────────────────────────────────────
        const productImageUpload = document.getElementById('productImageUpload');
        if (productImageUpload) {
            productImageUpload.addEventListener('change', () => {
                const file = productImageUpload.files[0];
                if (!file) return;

                if (file.size > 2 * 1024 * 1024) {
                    alert('Ukuran foto terlalu besar! Maksimal 2MB.');
                    productImageUpload.value = '';
                    return;
                }

                const reader = new FileReader();
                reader.onload = (e) => {
                    const base64 = e.target.result;
                    product.img = base64;
                    saveProductToLocal();
                    renderGallery();
                    productImageUpload.value = '';
                    alert('Foto utama produk berhasil diperbarui!');
                };
                reader.readAsDataURL(file);
            });
        }

        // ── Admin: Tambah Foto Gallery Tambahan ───────────────────────────────
        const galleryImageUpload = document.getElementById('galleryImageUpload');
        if (galleryImageUpload) {
            galleryImageUpload.addEventListener('change', () => {
                const file = galleryImageUpload.files[0];
                if (!file) return;

                if (file.size > 2 * 1024 * 1024) {
                    alert('Ukuran foto terlalu besar! Maksimal 2MB.');
                    galleryImageUpload.value = '';
                    return;
                }

                const reader = new FileReader();
                reader.onload = (e) => {
                    const base64 = e.target.result;
                    if (!product.gallery) product.gallery = [];
                    product.gallery.push(base64);
                    saveProductToLocal();
                    renderGallery();
                    galleryImageUpload.value = '';
                    alert('Foto tambahan berhasil diunggah!');
                };
                reader.readAsDataURL(file);
            });
        }
