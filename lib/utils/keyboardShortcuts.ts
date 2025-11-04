/**
 * Keyboard shortcuts utility
 */

export function setupKeyboardShortcuts() {
  if (typeof window === 'undefined') return;

  const handleKeyPress = (e: KeyboardEvent) => {
    // Ignore if typing in input/textarea
    if (
      e.target instanceof HTMLInputElement ||
      e.target instanceof HTMLTextAreaElement
    ) {
      return;
    }

    // / key - Focus search
    if (e.key === '/' && !e.ctrlKey && !e.metaKey) {
      e.preventDefault();
      const searchInput = document.querySelector('input[type="text"][placeholder*="Search"]') as HTMLInputElement;
      if (searchInput) {
        searchInput.focus();
      }
    }

    // ? key - Show shortcuts help
    if (e.key === '?' && !e.ctrlKey && !e.metaKey) {
      e.preventDefault();
      // Toggle shortcuts modal or show help
      const event = new CustomEvent('showKeyboardShortcuts');
      window.dispatchEvent(event);
    }

    // Escape - Close modals
    if (e.key === 'Escape') {
      // Close any open modals (handled by individual components)
    }
  };

  window.addEventListener('keydown', handleKeyPress);

  return () => {
    window.removeEventListener('keydown', handleKeyPress);
  };
}


