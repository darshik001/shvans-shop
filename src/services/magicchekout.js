import axios from "axios";
import { ClearCarts } from "../toolkit/slices/user/carts";

const razorpayPaymentOrder = async (carts) => {
  try {
    const response = await axios.post(`${import.meta.env.VITE_API_URL}/user/razorpay/payment-order`, { carts });
    return response.data;
  } catch (error) {
    return { error: error.response.data.message || error.message || "An error occurred while creating the payment order." };

  }
}


const razorpayPaymentVerify = async (razorpay_order_id, razorpay_payment_id, razorpay_signature) => {
  try {
    const response = await axios.post(`${import.meta.env.VITE_API_URL}/user/razorpay/varify-payment`, { razorpay_order_id, razorpay_payment_id, razorpay_signature });
    return response.data;
  } catch (error) {
    return { error: error.response.data.message || error.message || "An error occurred while creating the payment order." };

  }
}




export const razorpayMagickchekout = async (
  carts,
  navigate,
  dispatch
) => {
  try {
    // Create Razorpay Order
    const paymentOrder = await razorpayPaymentOrder(carts);

    if (paymentOrder.error) {
      return { error: paymentOrder.error };
    }

    const order = paymentOrder.PaymentOrder;

    if (!order?.id) {
      return { error: "Razorpay order ID not found" };
    }

    return await new Promise((resolve) => {

      // Magic Checkout Options
      const options = {
        key:
          paymentOrder.razorpayKey ||
          import.meta.env.VITE_RAZORPAY_KEY_ID,

        one_click_checkout: true,
        order_id: order.id,
        show_coupons: true,

        // Payment Success
        handler: async function (response) {
          try {

            // Verify Payment
            const verifyResponse = await razorpayPaymentVerify(
              response.razorpay_order_id,
              response.razorpay_payment_id,
              response.razorpay_signature
            );

            console.log(verifyResponse, "verifyResponse");

            // Payment Verified
            if (verifyResponse.success && verifyResponse.order) {
            console.log("Running")
              const result = dispatch(ClearCarts());
console.log("ClearCarts Result:", result);
    console.log("After ClearCarts");
              navigate("/order-success", {
                state: {
                  order: verifyResponse.order,
                },
                replace: true,
              });

              return resolve({
                message:
                  verifyResponse.message ||
                  "Order Placed Successfully",
              });
            }

            return resolve({
              error:
                verifyResponse.error ||
                "Payment verification failed",
            });

          } catch (error) {

            return resolve({
              error: error.message || "Payment verification failed",
            });

          }
        },

        // Checkout Closed
        modal: {
          ondismiss: function () {
            resolve({
              cancelled: true,
            });
          },
        },
      };

      // Open Magic Checkout
      const razorpay = new window.Razorpay(options);

      // Payment Failed
      razorpay.on("payment.failed", function (response) {

        console.log("Payment Failed:", response.error);

        resolve({
          error:
            response.error?.description ||
            "Payment failed. Please try again.",
        });
      });

      razorpay.open();
    });

  } catch (error) {

    console.log("Magic Checkout Error:", error);

    return {
      error: error.message || "Unable to open checkout",
    };
  }
};


// export const razorpayMagickchekout = async (carts) => {
//   try {
//     // 1. Create Razorpay Order
//     const paymentOrder = await razorpayPaymentOrder(carts);

//     if (paymentOrder.error) {
//       return { error: paymentOrder.error };
//     }

//     console.log("Payment Order:", paymentOrder);

//     // 2. Get Razorpay Order ID
//     const order = paymentOrder.PaymentOrder;

//     // 3. Magic Checkout Options
//     const options = {
//       key: paymentOrder.razorpayKey || import.meta.env.VITE_RAZORPAY_KEY_ID,
//       one_click_checkout: true,
//       order_id: order.id,
//       show_coupons: true,
//       handler: async function (response) {
//         console.log("Payment Success:", response);

//         // Verify Payment API અહીં call કરીશું
//       },


//     };

//     // 4. Open Magic Checkout
//     const razorpay = new window.Razorpay(options);

//     razorpay.on("payment.failed", function (response) {
//       console.log("Payment Failed:", response.error);
//     });

//     razorpay.open();

//   } catch (error) {
//     console.log("Magic Checkout Error:", error);
//     return { error: error.message };
//   }
// };