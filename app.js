/* =========================================================
   SUNDOR GHOR TRADER'S
   COMPLETE APP.JS
   Reseller Management Portal
========================================================= */


/* =========================================================
   1. SUPABASE CONFIGURATION
========================================================= */

const SUPABASE_URL =
    "https://jbdnndzfozyvkcdmpwwd.supabase.co";

const SUPABASE_ANON_KEY =
    "sb_publishable_9pYrqK6R-GAOqURbwnyLRQ_b6k0tAtK";

const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_ANON_KEY
);


/* =========================================================
   2. GLOBAL VARIABLES
========================================================= */

let currentUser = null;
let currentProfile = null;


/* =========================================================
   3. BASIC HELPERS
========================================================= */

function $(id) {
    return document.getElementById(id);
}


function money(amount) {
    return "৳" + Number(amount || 0).toFixed(2);
}


function escapeHTML(value) {

    return String(value ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");

}


function showMessage(id, text) {

    const element = $(id);

    if (element) {
        element.textContent = text;
    }

}


/* =========================================================
   4. PAGE CONTROL
========================================================= */

function hideAllPages() {

    document.querySelectorAll(".page").forEach(page => {
        page.classList.add("hidden");
    });

    if ($("resellerDashboard")) {
        $("resellerDashboard").classList.add("hidden");
    }

    if ($("adminDashboard")) {
        $("adminDashboard").classList.add("hidden");
    }

}


function showPage(pageId) {

    hideAllPages();

    const page = $(pageId);

    if (page) {
        page.classList.remove("hidden");
    }

}


/* =========================================================
   5. PROFILE
========================================================= */

async function getProfile(userId) {

    const { data, error } = await supabaseClient
        .from("profiles")
        .select("*")
        .eq("id", userId)
        .single();

    if (error) {

        console.error("Profile error:", error);

        return null;
    }

    return data;
}


/* =========================================================
   6. LOGIN
========================================================= */

async function login(event) {

    event.preventDefault();

    const email = $("loginEmail").value.trim();
    const password = $("loginPassword").value;

    showMessage(
        "loginMessage",
        "Checking your account..."
    );


    const { data, error } =
        await supabaseClient.auth.signInWithPassword({

            email: email,
            password: password

        });


    if (error) {

        showMessage(
            "loginMessage",
            "Login failed. Please check your email and password."
        );

        console.error(error);

        return;
    }


    currentUser = data.user;

    currentProfile =
        await getProfile(currentUser.id);


    if (!currentProfile) {

        await supabaseClient.auth.signOut();

        showMessage(
            "loginMessage",
            "Account profile not found."
        );

        return;
    }


    if (currentProfile.status !== "active") {

        await supabaseClient.auth.signOut();

        showMessage(
            "loginMessage",
            "Your account is not active. Please contact admin."
        );

        return;
    }


    if (currentProfile.role === "admin") {

        await openAdminDashboard();

    } else {

        await openResellerDashboard(
            currentProfile
        );

    }

}


/* =========================================================
   7. REGISTER RESELLER
========================================================= */

async function registerUser(event) {

    event.preventDefault();

    const name =
        $("registerName").value.trim();

    const phone =
        $("registerPhone").value.trim();

    const email =
        $("registerEmail").value.trim();

    const password =
        $("registerPassword").value;


    showMessage(
        "registerMessage",
        "Creating your account..."
    );


    const { data, error } =
        await supabaseClient.auth.signUp({

            email: email,

            password: password,

            options: {

                data: {

                    full_name: name,

                    phone: phone

                }

            }

        });


    if (error) {

        showMessage(
            "registerMessage",
            error.message
        );

        return;
    }


    /*
       IMPORTANT:
       profiles table should have a trigger
       that creates the profile automatically.
    */


    showMessage(
        "registerMessage",
        "Registration successful. Please check your email."
    );

}


/* =========================================================
   8. PASSWORD RESET
========================================================= */

async function resetPassword(event) {

    event.preventDefault();

    const email =
        $("resetEmail").value.trim();


    showMessage(
        "resetMessage",
        "Sending reset link..."
    );


    const { error } =
        await supabaseClient.auth
            .resetPasswordForEmail(
                email,
                {
                    redirectTo:
                        window.location.origin +
                        window.location.pathname
                }
            );


    if (error) {

        showMessage(
            "resetMessage",
            error.message
        );

        return;
    }


    showMessage(
        "resetMessage",
        "Password reset link sent to your email."
    );

}


/* =========================================================
   9. RESELLER DASHBOARD
========================================================= */

async function openResellerDashboard(profile) {

    currentProfile = profile;

    hideAllPages();


    if ($("resellerDashboard")) {
        $("resellerDashboard")
            .classList.remove("hidden");
    }


    const name =
        profile.full_name || "Reseller";

    const resellerID =
        profile.reseller_id || "Not assigned";

    const phone =
        profile.phone || "Not available";


    if ($("resellerName")) {
        $("resellerName").textContent = name;
    }


    if ($("resellerID")) {
        $("resellerID").textContent =
            "Reseller ID: " + resellerID;
    }


    if ($("profileResellerID")) {
        $("profileResellerID").textContent =
            resellerID;
    }


    if ($("profileResellerName")) {
        $("profileResellerName").textContent =
            name;
    }


    if ($("profileResellerPhone")) {
        $("profileResellerPhone").textContent =
            phone;
    }


    if ($("resellerBalance")) {
        $("resellerBalance").textContent =
            money(profile.balance);
    }


    await loadResellerStats(profile.id);

}


/* =========================================================
   10. RESELLER STATISTICS
========================================================= */

async function loadResellerStats(userId) {

    const { data, error } =
        await supabaseClient
            .from("orders")
            .select("status, profit")
            .eq("reseller_id", userId);


    if (error) {

        console.error(
            "Order statistics error:",
            error
        );

        return;
    }


    const orders = data || [];


    const total =
        orders.length;


    const delivered =
        orders.filter(
            order =>
                order.status === "delivered"
        ).length;


    const profit =
        orders.reduce(
            (sum, order) =>
                sum + Number(order.profit || 0),
            0
        );


    if ($("totalOrders")) {
        $("totalOrders").textContent =
            total;
    }


    if ($("deliveredOrders")) {
        $("deliveredOrders").textContent =
            delivered;
    }


    if ($("totalProfit")) {
        $("totalProfit").textContent =
            money(profit);
    }

}


/* =========================================================
   11. PLACE ORDER
========================================================= */

function openPlaceOrder() {

    closeSections();


    if ($("placeOrderSection")) {

        $("placeOrderSection")
            .classList.remove("hidden");

    }


    fillResellerOrderInfo();

    loadProductsIntoOrderForm();

    calculateOrder();

}


/* =========================================================
   12. AUTO RESELLER INFORMATION
========================================================= */

function fillResellerOrderInfo() {

    if (!currentProfile) {
        return;
    }


    if ($("orderResellerID")) {
        $("orderResellerID").textContent =
            currentProfile.reseller_id || "-";
    }


    if ($("orderResellerName")) {
        $("orderResellerName").textContent =
            currentProfile.full_name || "-";
    }


    if ($("orderResellerPhone")) {
        $("orderResellerPhone").textContent =
            currentProfile.phone || "-";
    }

}


/* =========================================================
   13. LOAD PRODUCTS
========================================================= */

async function loadProductsIntoOrderForm() {

    const select =
        $("orderProductSelect");


    if (!select) {
        return;
    }


    const { data, error } =
        await supabaseClient
            .from("products")
            .select("*")
            .eq("active", true)
            .order("created_at", {
                ascending: false
            });


    if (error) {

        console.error(
            "Product loading error:",
            error
        );

        return;
    }


    select.innerHTML =
        `<option value="">
            Select Product
        </option>`;


    (data || []).forEach(product => {

        const option =
            document.createElement("option");


        option.value =
            product.id;


        option.textContent =
            product.name +
            " | Cost " +
            money(product.cost);


        option.dataset.cost =
            product.cost;


        select.appendChild(option);

    });

}


/* =========================================================
   14. PRODUCT SELECT
========================================================= */

function productSelected() {

    const select =
        $("orderProductSelect");


    if (!select) {
        return;
    }


    const option =
        select.options[
            select.selectedIndex
        ];


    if (!option) {
        return;
    }


    const cost =
        Number(
            option.dataset.cost || 0
        );


    if ($("productCost")) {

        $("productCost").value =
            cost;

    }


    if ($("orderProductName")) {

        $("orderProductName").value =
            option.textContent
                .split(" | Cost")[0];

    }


    calculateOrder();

}


/* =========================================================
   15. ORDER CALCULATION
========================================================= */

function calculateOrder() {

    const productCost =
        Number(
            $("productCost")?.value || 0
        );


    const quantity =
        Number(
            $("productQuantity")?.value || 1
        );


    const sellingPrice =
        Number(
            $("customerProductPrice")?.value || 0
        );


    const delivery =
        Number(
            $("deliveryCharge")?.value || 0
        );


    const cod =
        Number(
            $("codAmount")?.value || 0
        );


    const totalProductCost =
        productCost * quantity;


    const totalCustomerPay =
        sellingPrice + delivery;


    const profit =
        sellingPrice -
        totalProductCost;


    if ($("summaryProductPrice")) {

        $("summaryProductPrice")
            .textContent =
            money(sellingPrice);

    }


    if ($("summaryDelivery")) {

        $("summaryDelivery")
            .textContent =
            money(delivery);

    }


    if ($("summaryCOD")) {

        $("summaryCOD")
            .textContent =
            money(cod);

    }


    if ($("summaryProfit")) {

        $("summaryProfit")
            .textContent =
            money(profit);

    }


    if ($("summaryTotal")) {

        $("summaryTotal")
            .textContent =
            money(totalCustomerPay);

    }

}


/* =========================================================
   16. AUTO CALCULATION LISTENER
========================================================= */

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


document.addEventListener(
    "change",
    function(event) {

        if (
            event.target.id ===
            "orderProductSelect"
        ) {

            productSelected();

        }

    }
);


/* =========================================================
   17. SUBMIT ORDER
========================================================= */

async function submitOrder(event) {

    event.preventDefault();


    if (!currentUser ||
        !currentProfile) {

        alert(
            "Please login first."
        );

        return;
    }


    const productName =
        $("orderProductName")
            ?.value.trim() || "";


    const productCost =
        Number(
            $("productCost")?.value || 0
        );


    const quantity =
        Number(
            $("productQuantity")?.value || 1
        );


    const sellingPrice =
        Number(
            $("customerProductPrice")
                ?.value || 0
        );


    const delivery =
        Number(
            $("deliveryCharge")
                ?.value || 0
        );


    const cod =
        Number(
            $("codAmount")
                ?.value || 0
        );


    const customerName =
        $("customerName")
            ?.value.trim() || "";


    const customerPhone =
        $("customerPhone")
            ?.value.trim() || "";


    const district =
        $("customerDistrict")
            ?.value.trim() || "";


    const area =
        $("customerArea")
            ?.value.trim() || "";


    const address =
        $("customerAddress")
            ?.value.trim() || "";


    const paymentMethod =
        $("paymentMethod")
            ?.value || "COD";


    const note =
        $("customerNote")
            ?.value.trim() || "";


    if (!productName) {

        alert(
            "Please select or enter a product."
        );

        return;
    }


    if (!customerName ||
        !customerPhone ||
        !address) {

        alert(
            "Please enter customer name, phone and address."
        );

        return;
    }


    /*
       PROFIT

       Customer selling price
       - product cost

       Delivery charge is kept separately.
    */

    const totalProductCost =
        productCost * quantity;


    const profit =
        sellingPrice -
        totalProductCost;


    const message =
        $("orderMessage");


    if (message) {
        message.textContent =
            "Submitting order...";
    }


    /*
       IMPORTANT:
       Reseller ID + Name + Phone
       are automatically taken from
       the logged-in reseller profile.
    */

    const orderData = {

        reseller_id:
            currentUser.id,

        reseller_code:
            currentProfile.reseller_id,

        reseller_name:
            currentProfile.full_name,

        reseller_phone:
            currentProfile.phone,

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
            customerName,

        customer_phone:
            customerPhone,

        customer_district:
            district,

        customer_area:
            area,

        customer_address:
            address,

        payment_method:
            paymentMethod,

        customer_note:
            note,

        status:
            "pending"

    };


    const {
        data,
        error
    } =
        await supabaseClient
            .from("orders")
            .insert(orderData)
            .select()
            .single();


    if (error) {

        console.error(
            "Order submission error:",
            error
        );


        if (message) {

            message.textContent =
                "Order failed: " +
                error.message;

        }

        return;
    }


    if (message) {

        message.textContent =
            "Order submitted successfully!";

    }


    alert(
        "Order submitted successfully!\n\n" +
        "Order ID: " +
        data.id
    );


    if ($("orderForm")) {

        $("orderForm").reset();

    }


    if ($("productQuantity")) {

        $("productQuantity").value =
            1;

    }


    calculateOrder();


    await loadResellerStats(
        currentUser.id
    );

}


/* =========================================================
   18. MY ORDERS
========================================================= */

async function openMyOrders() {

    closeSections();


    if ($("myOrdersSection")) {

        $("myOrdersSection")
            .classList.remove("hidden");

    }


    await loadMyOrders();

}


async function loadMyOrders() {

    if (!currentUser) {
        return;
    }


    const list =
        $("myOrdersList");


    if (!list) {
        return;
    }


    list.innerHTML =
        "<div class='empty-state'>Loading orders...</div>";


    const {
        data,
        error
    } =
        await supabaseClient
            .from("orders")
            .select("*")
            .eq(
                "reseller_id",
                currentUser.id
            )
            .order(
                "created_at",
                {
                    ascending: false
                }
            );


    if (error) {

        console.error(error);

        list.innerHTML =
            "<div class='empty-state'>Unable to load orders.</div>";

        return;
    }


    if (!data ||
        data.length === 0) {

        list.innerHTML =
            "<div class='empty-state'>No orders found.</div>";

        return;
    }


    list.innerHTML =
        data.map(order => `

            <div class="order-card">

                <div class="order-card-header">

                    <strong>
                        Order #${escapeHTML(order.id)}
                    </strong>

                    <span class="order-status">
                        ${escapeHTML(
                            order.status || "pending"
                        )}
                    </span>

                </div>


                <div class="order-details">

                    <div>
                        Product:
                        ${escapeHTML(
                            order.product_name || "-"
                        )}
                    </div>


                    <div>
                        Quantity:
                        ${escapeHTML(
                            order.quantity || 1
                        )}
          
