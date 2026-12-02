/** Red asterisk shown after a label for required fields. Decorative: the input carries aria-required. */
export function RequiredMark() {
  return (
    <span aria-hidden="true" className="ml-1 text-milestone-danger">
      *
    </span>
  );
}
