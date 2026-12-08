/* Site settings.
   formEndpoint: the booking-form relay (a Cloudflare Worker). It holds the recipient
   addresses as secrets and passes each request to FormSubmit to email, so no address
   appears in this public site. Leave it empty to run the forms in preview mode (nothing sent). */
window.PT_CONFIG = {
  formEndpoint: "https://peterticktin-forms.pitchzing.workers.dev/submit"
};
