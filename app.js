/* =====================================================
   SUNDOR GHOR TRADER'S
   COMPLETE RESELLER MANAGEMENT SYSTEM
   MAIN JAVASCRIPT
===================================================== */


/* =====================================================
   1. SUPABASE CONFIGURATION
===================================================== */

const SUPABASE_URL =
    "YOUR_SUPABASE_PROJECT_URL";

const SUPABASE_ANON_KEY =
    "YOUR_SUPABASE_ANON_KEY";


const supabaseClient =
    window.supabase.createClient(
        SUPABASE_URL,
        SUPABASE_ANON_KEY
    );


/* =====================================================
   2. GLOBAL USER VARIABLES
===================================================== */

let currentUser = null;
let currentProfile = null;


/* =====================================================
   3. PAGE CONTROL
===================================================== */

function hideAllPages() {

    document.querySelectorAll(".page").forEach(page => {
        page.classList.add("hidden");
    });

    const resellerDashboard =
        document.getElementById("resellerDashboard");

    const adminDashboard =
        document.getElementById("adminDashboard");

    if (resellerDashboard) {
        resellerDashboard.classList.add("hidden");
    }

    if (adminDashboard) {
        adminDashboard.classList.add("hidden");
    }

}


function showPage(pageId) {

    hideAllPages();

    const page =
        document.getElementById(pageId);

    if (page) {
        page.classList.remove("hidden");
    }

}


/* =====================================================
   4. SAFE HTML
===================================================== */

function escapeHTML(value) {

    if (value === null || value === undefined) {
        return "";
    }

    return String(value)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");

}


/* =====================================================
   5. GET CURRENT PROFILE
===================================================== */

async function getProfile(userId) {

    const {
        data,
        error
    } =
        await supabaseClient
            .from("profiles")
            .select("*")
            .eq("id", userId)
            .single();


    if (error) {

        console.error(
            "Profile error:",
            error
        );

        return null;
    }


    return data;

}


/* =====================================================
   6. LOGIN
===================================================== */

async function login(event) {

    event.preventDefault();


    const email =
        document
            .getElementById("loginEmail")
            .value
            .trim();


    const password =
        document
            .getElementById("loginPassword")
            .value;


    const message =
        document
            .getElementById("loginMessage");


    message.textContent =
        "Checking your account...";


    const {
        data,
        error
    } =
        await supabaseClient
            .auth
            .signInWithPassword({

                email: email,

                password: password

            });


    if (error) {

        console.error(error);

        message.textContent =
            "Login failed. Please check your email and password.";

        return;
    }


    currentUser =
        data.user;


    currentProfile =
        await getProfile(
            currentUser.id
        );


    if (!currentProfile) {

        await supabaseClient
            .auth
            .signOut();

        currentUser = null;

        message.textContent =
            "Your account profile was not found.";

        return;
    }


    /* ACCOUNT STATUS CHECK */

    if (
        currentProfile.status !==
        "active"
    ) {

        await supabaseClient
            .auth
            .signOut();

        currentUser = null;
        currentProfile = null;

        message.textContent =
            "Your account is not active. Please contact admin.";

        return;
    }


    /* ROLE CHECK */

    if (
        currentProfile.role ===
        "admin"
    ) {

        await openAdminDashboard();

    } else {

        await openResellerDashboard(
            currentProfile
        );

    }

}


/* =====================================================
   7. REGISTER
===================================================== */

async function registerUser(event) {

    event.preventDefault();


    const name =
        document
            .getElementById("registerName")
            .value
            .trim();


    const phone =
        document
            .getElementById("registerPhone")
            .value
            .trim();


    const email =
        document
            .getElementById("registerEmail")
            .value
            .trim();


    const password =
        document
            .getElementById("registerPassword")
            .value;


    const message =
        document
            .getElementById("registerMessage");


    if (password.length < 6) {

        message.textContent =
            "Password must contain at least 6 characters.";

        return;
    }


    message.textContent =
        "Creating your reseller account...";


    const {
        data,
        error
    } =
        await supabaseClient
            .auth
            .signUp({

                email: email,

                password: password,

                options: {

                    data: {

                        full_name:
                            name,

                        phone:
                            phone

                    }

                }

            });


    if (error) {

        console.error(error);

        message.textContent =
            error.message;

        return;
    }


    message.textContent =
        "Registration successful. Please check your email if email confirmation is enabled.";

}


/* =====================================================
   8. PASSWORD RESET
===================================================== */

async function resetPassword(event) {

    event.preventDefault();


    const email =
        document
            .getElementById("resetEmail")
            .value
            .trim();


    const message =
        document
            .getElementById("resetMessage");


    message.textContent =
        "Sending reset link...";


    const {
        error
    } =
        await supabaseClient
            .auth
            .resetPasswordForEmail(
                email,
                {
                    redirectTo:
                        window.location.href
                }
            );


    if (error) {

        message.textContent =
            error.message;

        return;
    }


    message.textContent =
        "Password reset link sent to your email.";

}


/* =====================================================
   9. RESELLER DASHBOARD
===================================================== */

async function openResellerDashboard(profile) {

    currentProfile =
        profile;


    hideAllPages();


    const dashboard =
        document.getElementById(
            "resellerDashboard"
        );


    if (dashboard) {
        dashboard.classList.remove("hidden");
    }


    const name =
        profile.full_name ||
        "Reseller";


    const resellerID =
        profile.reseller_id ||
        "Not assigned";


    const phone =
        profile.phone ||
        "Not available";


    const nameElement =
        document.getElementById(
            "resellerName"
        );


    const idElement =
        document.getElementById(
            "resellerID"
        );


    const balanceElement =
        document.getElementById(
            "resellerBalance"
        );


    if (nameElement) {

        nameElement.textContent =
            name;

    }


    if (idElement) {

        idElement.textContent =
            "Reseller ID: " +
            resellerID;

    }


    if (balanceElement) {

        balanceElement.textContent =
            "৳" +
            Number(
                profile.balance || 0
            ).toFixed(2);

    }


    /* PROFILE DETAILS */

    const profileID =
        document.getElementById(
            "profileResellerID"
        );


    const profileName =
        document.getElementById(
            "profileResellerName"
        );


    const profilePhone =
        document.getElementById(
            "profileResellerPhone"
        );


    if (profileID) {
        profileID.textContent =
            resellerID;
    }


    if (profileName) {
        profileName.textContent =
            name;
    }


    if (profilePhone) {
        profilePhone.textContent =
            phone;
    }


    await loadResellerStats(
        profile.id
    );

}


/* =====================================================
   10. RESELLER STATISTICS
===================================================== */

async function loadResellerStats(userId) {

    const {
        data,
        error
    } =
        await supabaseClient
            .from("orders")
            .select(
                "status, profit"
            )
            .eq(
                "reseller_id",
                userId
            );


    if (error) {

        console.error(
            "Statistics error:",
            error
        );

        return;
    }


    const orders =
        data || [];


    const total =
        orders.length;


    const delivered =
        orders.filter(
            order =>
                order.status ===
                "delivered"
        ).length;


    const profit =
        orders.reduce(
            (
                total,
                order
            ) => {

                return total +
                    Number(
                        order.profit || 0
                    );

            },
            0
        );


    const totalOrders =
        document.getElementById(
            "totalOrders"
        );


    const deliveredOrders =
        document.getElementById(
            "deliveredOrders"
        );


    const totalProfit =
        document.getElementById(
            "totalProfit"
        );


    if (totalOrders) {

        totalOrders.textContent =
            total;

    }


    if (deliveredOrders) {

        deliveredOrders.textContent =
            delivered;

    }


    if (totalProfit) {

        totalProfit.textContent =
            "৳" +
            profit.toFixed(2);

    }

}


/* =====================================================
   11. OPEN PLACE ORDER
===================================================== */

function openPlaceOrder() {

    closeSections();


    const section =
        document.getElementById(
            "placeOrderSection"
        );


    if (section) {

        section.classList.remove(
            "hidden"
        );

    }


    fillResellerOrderInfo();

    calculateOrder();

}


/* =====================================================
   12. AUTO RESELLER INFORMATION
===================================================== */

function fillResellerOrderInfo() {

    if (!currentProfile) {
        return;
    }


    const resellerID =
        document.getElementById(
            "orderResellerID"
        );


    const resellerName =
        document.getElementById(
            "orderResellerName"
        );


    const resellerPhone =
        document.getElementById(
            "orderResellerPhone"
        );


    if (resellerID) {

        resellerID.textContent =
            currentProfile.reseller_id ||
            "-";

    }


    if (resellerName) {

        resellerName.textContent =
            currentProfile.full_name ||
            "-";

    }


    if (resellerPhone) {

        resellerPhone.textContent =
            currentProfile.phone ||
            "-";

    }

}


/* =====================================================
   13. ORDER CALCULATION
===================================================== */

function calculateOrder() {

    const productCostElement =
        document.getElementById(
            "productCost"
        );


    const quantityElement =
        document.getElementById(
            "productQuantity"
        );


    const sellingPriceElement =
        document.getElementById(
            "customerProductPrice"
        );


    const deliveryElement =
        document.getElementById(
            "deliveryCharge"
        );


    const codElement =
        document.getElementById(
            "codAmount"
        );


    if (
        !productCostElement ||
        !quantityElement ||
        !sellingPriceElement ||
        !deliveryElement ||
        !codElement
    ) {

        return;

    }


    const productCost =
        Number(
            productCostElement.value || 0
        );


    const quantity =
        Number(
            quantityElement.value || 1
        );


    const sellingPrice =
        Number(
            sellingPriceElement.value || 0
        );


    const delivery =
        Number(
            deliveryElement.value || 0
        );


    const cod =
        Number(
            codElement.value || 0
        );


    const totalProductCost =
        productCost *
        quantity;


    /*
       PROFIT

       Customer Selling Price
       - Product Cost
       - Delivery Charge

       = Reseller Profit
    */

    const profit =
        sellingPrice -
        totalProductCost -
        delivery;


    const summaryProductPrice =
        document.getElementById(
            "summaryProductPrice"
        );


    const summaryDelivery =
        document.getElementById(
            "summaryDelivery"
        );


    const summaryCOD =
        document.getElementById(
            "summaryCOD"
        );


    const summaryProfit =
        document.getElementById(
            "summaryProfit"
        );


    if (summaryProductPrice) {

        summaryProductPrice.textContent =
            "৳" +
            sellingPrice.toFixed(2);

    }


    if (summaryDelivery) {

        summaryDelivery.textContent =
            "৳" +
            delivery.toFixed(2);

    }


    if (summaryCOD) {

        summaryCOD.textContent =
            "৳" +
            cod.toFixed(2);

    }


    if (summaryProfit) {

        summaryProfit.textContent =
            "৳" +
            profit.toFixed(2);

    }

}


/* =====================================================
   14. AUTO CALCULATION LISTENER
===================================================== */

document.addEventListener(
    "input",
    function(event) {

        const ids = [

            "productCost",

            "productQuantity",

            "customerProductPrice",

            "deliveryCharge",

            "codAmount"

        ];


        if (
            ids.includes(
                event.target.id
            )
        ) {

            calculateOrder();

        }

    }
);


/* =====================================================
   15. SUBMIT ORDER
===================================================== */

async function submitOrder(event) {

    event.preventDefault();


    if (
        !currentUser ||
        !currentProfile
    ) {

        alert(
            "Please login first."
        );

        return;
    }


    /* PRODUCT */

    const productName =
        document
            .getElementById(
                "orderProductName"
            )
            .value
            .trim();


    const productCost =
        Number(
            document
                .getElementById(
                    "productCost"
                )
                .value
        );


    const quantity =
        Number(
            document
                .getElementById(
                    "productQuantity"
                )
                .value
        );


    const sellingPrice =
        Number(
            document
                .getElementById(
                    "customerProductPrice"
                )
                .value
        );


    /* DELIVERY */

    const delivery =
        Number(
            document
                .getElementById(
                    "deliveryCharge"
                )
                .value
        );


    /* COD */

    const cod =
        Number(
            document
                .getElementById(
                    "codAmount"
                )
                .value
        );


    /* CUSTOMER */

    const customerName =
        document
            .getElementById(
                "customerName"
            )
            .value
            .trim();


    const customerPhone =
        document
            .getElementById(
                "customerPhone"
            )
            .value
            .trim();


    const district =
        document
            .getElementById(
                "customerDistrict"
            )
            .value
            .trim();


    const area =
        document
            .getElementById(
                "customerArea"
            )
            .value
            .trim();


    const address =
        document
            .getElementById(
                "customerAddress"
            )
            .value
            .trim();


    const paymentMethod =
        document
            .getElementById(
                "paymentMethod"
            )
            .value;


    const note =
        document
            .getElementById(
                "customerNote"
            )
            .value
            .trim();


    /* VALIDATION */

    if (!productName) {

        alert(
            "Please enter product name."
        );

        return;
    }


    if (
        productCost <= 0
    ) {

        alert(
            "Please enter valid product cost."
        );

        return;
    }


    if (
        quantity <= 0
    ) {

        alert(
            "Quantity must be at least 1."
        );

        return;
    }


    if (
        sellingPrice <= 0
    ) {

        alert(
            "Please enter customer selling price."
        );

        return;
    }


    if (
        delivery < 0
    ) {

        alert(
            "Delivery charge cannot be negative."
        );

        return;
    }


    if (
        cod < 0
    ) {

        alert(
            "COD amount cannot be negative."
        );

        return;
    }


    if (!customerName) {

        alert(
            "Please enter customer name."
        );

        return;
    }


    if (!customerPhone) {

        alert(
            "Please enter customer phone."
        );

        return;
    }


    if (!customerAddressValid(address)) {

        alert(
            "Please enter customer address."
        );

        return;
    }


    /* PROFIT */

    const profit =
        sellingPrice -
        (
            productCost *
            quantity
        ) -
        delivery;


    const message =
        document.getElementById(
            "orderMessage"
        );


    if (message) {

        message.textContent =
            "Submitting order...";

    }


    /*
       IMPORTANT

       RESELLER INFORMATION IS TAKEN
       FROM THE LOGGED-IN PROFILE.

       USER CANNOT CHOOSE ANOTHER
       RESELLER ID FROM THE FORM.
    */

    const orderData = {

        reseller_id:
            currentUser.id,

        reseller_code:
            currentProfile.reseller_id ||
            null,

        reseller_name:
            currentProfile.full_name ||
            null,

        reseller_phone:
            currentProfile.phone ||
            null,

        product_name:
            productName,

        product_cost:
            productCost,

        quantity:
            quantity,

        selling_price:
            sellingPrice,

        delivery_charge:
            delivery,

        cod_amount:
            cod,

        profit:
            profit,

        customer_name:
      
