// Older site pages still load this entry point. Keep their navigation working
// without starting the retired self-hosted player or requesting its audio.
document.querySelectorAll('[data-mix-listen]').forEach(link => {
    link.href = '/mix-lounge/';
    link.hidden = false;
});
