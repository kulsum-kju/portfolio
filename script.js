// Import the functions you need from the SDKs you need
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.9.0/firebase-app.js";
import { getAnalytics } from "https://www.gstatic.com/firebasejs/12.9.0/firebase-analytics.js";
import { getFirestore, collection, addDoc } from "https://www.gstatic.com/firebasejs/12.9.0/firebase-firestore.js";

// Your web app's Firebase configuration
const firebaseConfig = {
    apiKey: "AIzaSyAixCSmFf9cHIt94cxRVdRtL1SHIA34pnQ",
    authDomain: "portfolio-7a762.firebaseapp.com",
    projectId: "portfolio-7a762",
    storageBucket: "portfolio-7a762.firebasestorage.app",
    messagingSenderId: "469826804998",
    appId: "1:469826804998:web:ad1001edbd5d3f6c715287",
    measurementId: "G-L6C8G63E2F"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
const db = getFirestore(app);

document.addEventListener('DOMContentLoaded', () => {

    // Elements
    const navbar = document.querySelector('.navbar');
    const hamburger = document.querySelector('.hamburger');
    const navLinks = document.querySelector('.nav-links');
    const links = document.querySelectorAll('.nav-link');
    const sections = document.querySelectorAll('section');
    const backToTopBtn = document.getElementById('backToTop');
    const scrollProgress = document.getElementById('scroll-progress');
    const contactForm = document.getElementById('contactForm');
    const fadeElems = document.querySelectorAll('.fade-in');

    // 1. Navbar Toggle (Mobile)
    hamburger.addEventListener('click', () => {
        navLinks.classList.toggle('active');
        hamburger.classList.toggle('active');
    });

    // Close mobile menu when clicking a link
    links.forEach(link => {
        link.addEventListener('click', () => {
            navLinks.classList.remove('active');
            hamburger.classList.remove('active');
        });
    });

    // 2. Scroll Event Listener
    window.addEventListener('scroll', () => {
        let current = '';
        const scrollY = window.scrollY;

        // Navbar Styles on Scroll
        if (scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }

        // Active Link Highlight
        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.clientHeight;

            if (scrollY >= (sectionTop - 200)) {
                current = section.getAttribute('id');
            }
        });

        links.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href').includes(current)) {
                link.classList.add('active');
            }
        });

        // Back to Top Button Visibility
        if (scrollY > 500) {
            backToTopBtn.classList.add('active');
        } else {
            backToTopBtn.classList.remove('active');
        }

        // Scroll Progress Bar
        const winScroll = document.body.scrollTop || document.documentElement.scrollTop;
        const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
        const scrolled = (winScroll / height) * 100;
        scrollProgress.style.width = scrolled + "%";
    });

    // 3. Back to Top Action
    backToTopBtn.addEventListener('click', () => {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    });

    // 4. Reveal Animations on Scroll (Intersection Observer)
    const appearOptions = {
        threshold: 0.15,
        rootMargin: "0px 0px -50px 0px"
    };

    const appearOnScroll = new IntersectionObserver(function (entries, appearOnScroll) {
        entries.forEach(entry => {
            if (!entry.isIntersecting) {
                return;
            } else {
                entry.target.classList.add('appear');

                // Animate Skill Bars if the entry is the skills section or bar
                if (entry.target.classList.contains('skill-bar-container') || entry.target.closest('.skills')) {
                    // This logic handles skill bars inside the fade-in cards
                    const bar = entry.target.querySelector('.skill-bar');
                    if (bar) {
                        const width = bar.getAttribute('data-width');
                        bar.style.width = width;
                    }
                }

                appearOnScroll.unobserve(entry.target);
            }
        });
    }, appearOptions);

    fadeElems.forEach(elem => {
        appearOnScroll.observe(elem);
    });

    // Explicitly observe skill cards to trigger bar animation
    const skillCards = document.querySelectorAll('.skill-card');
    skillCards.forEach(card => {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const bar = entry.target.querySelector('.skill-bar');
                    const width = bar.getAttribute('data-width');
                    bar.style.width = width;
                    observer.unobserve(entry.target);
                }
            });
        }, appearOptions);
        observer.observe(card);
    });

    // 5. Contact Form Validation and Firestore Submission
    contactForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        let isValid = true;
        const nameInput = document.getElementById('name');
        const emailInput = document.getElementById('email');
        const messageInput = document.getElementById('message');

        // Simple Validation Logic
        if (nameInput.value.trim() === '') {
            setError(nameInput);
            isValid = false;
        } else {
            setSuccess(nameInput);
        }

        if (emailInput.value.trim() === '' || !isEmail(emailInput.value)) {
            setError(emailInput);
            isValid = false;
        } else {
            setSuccess(emailInput);
        }

        if (messageInput.value.trim() === '') {
            setError(messageInput);
            isValid = false;
        } else {
            setSuccess(messageInput);
        }

        if (isValid) {
            const submitBtn = contactForm.querySelector('button');
            const originalText = submitBtn.innerText;

            submitBtn.innerText = 'Sending...';
            submitBtn.disabled = true;

            try {
                // Add data to Firestore
                await addDoc(collection(db, "messages"), {
                    name: nameInput.value,
                    email: emailInput.value,
                    message: messageInput.value,
                    timestamp: new Date()
                });

                alert('Thank you! Your message has been sent successfully.');
                contactForm.reset();

                // Clear success classes
                [nameInput, emailInput, messageInput].forEach(input => {
                    input.parentElement.classList.remove('success');
                });
            } catch (error) {
                console.error("Error adding document: ", error);
                alert("Sorry, something went wrong. Please try again later.");
            } finally {
                submitBtn.innerText = originalText;
                submitBtn.disabled = false;
            }
        }
    });

    function setError(input) {
        const formGroup = input.parentElement;
        formGroup.classList.add('error');
        formGroup.classList.remove('success');
    }

    function setSuccess(input) {
        const formGroup = input.parentElement;
        formGroup.classList.remove('error');
        formGroup.classList.add('success');
    }

    function isEmail(email) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    }
});
