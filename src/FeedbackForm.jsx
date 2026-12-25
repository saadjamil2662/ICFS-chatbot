import { useState } from "react";
import { CheckCircle2, Star } from "lucide-react";
import { useT } from "./i18n.jsx";

const FIELD_CLASS = "w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600";

function FeedbackField({ label, multiline, ...props }) {
  const t = useT();
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium text-slate-700">{t(label)}</span>
      {multiline
        ? <textarea className={FIELD_CLASS + " resize-y"} {...props} />
        : <input className={FIELD_CLASS} {...props} />}
    </label>
  );
}

function StarRating({ name, label }) {
  const t = useT();
  const [selected, setSelected] = useState(0);
  return (
    <fieldset>
      <legend className="mb-1.5 text-sm font-medium text-slate-700">{t(label)}</legend>
      <div className="flex flex-wrap gap-1.5">
        {[1, 2, 3, 4, 5].map((rating) => (
          <label key={rating} className="cursor-pointer">
            <input
              type="radio"
              name={name}
              value={rating}
              aria-label={`${rating} / 5`}
              checked={selected === rating}
              onChange={() => setSelected(rating)}
              className="peer sr-only"
              required
            />
            <span className="grid h-10 w-10 place-items-center rounded-md peer-focus-visible:ring-2 peer-focus-visible:ring-emerald-600">
              <Star
                aria-hidden="true"
                className={"h-6 w-6 " + (selected >= rating ? "fill-amber-400 text-amber-600" : "text-slate-400")}
              />
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export default function FeedbackForm({ mode }) {
  const t = useT();
  const [previewed, setPreviewed] = useState(false);
  const isComplaint = mode === "complaint";

  if (previewed) {
    return (
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-center sm:p-8">
        <div role="status">
          <CheckCircle2 aria-hidden="true" className="mx-auto mb-3 h-9 w-9 text-emerald-700" />
          <h2 className="mb-2 text-lg font-semibold text-[#0b3b26]">
            {t(isComplaint ? "Complaint preview complete" : "Review preview complete")}
          </h2>
          <p className="mb-5 text-sm text-slate-700">{t("Nothing was sent or saved.")}</p>
        </div>
        <button type="button" onClick={() => setPreviewed(false)} className="font-medium text-emerald-800 underline underline-offset-4">
          {t("Start another preview")}
        </button>
      </div>
    );
  }

  return (
    <form
      autoComplete="off"
      className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8"
      onSubmit={(event) => {
        event.preventDefault();
        setPreviewed(true);
      }}
    >
      <FeedbackField label="Full Name" name="name" maxLength={100} required />
      <FeedbackField label="Email" name="email" type="email" maxLength={254} required />
      {isComplaint ? (
        <>
          <FeedbackField label="Phone Number" name="phone" type="tel" maxLength={30} required />
          <FeedbackField label="Complaint" name="complaint" multiline rows={4} maxLength={2000} required />
        </>
      ) : (
        <>
          <StarRating name="service" label="Service Quality" />
          <StarRating name="response" label="Response Time" />
          <StarRating name="overall" label="Overall Experience" />
          <FeedbackField label="Comment (optional)" name="comment" multiline rows={3} maxLength={2000} />
        </>
      )}
      <button
        type="submit"
        className="inline-flex items-center rounded-lg bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-800"
      >
        {t(isComplaint ? "Preview complaint" : "Preview review")}
      </button>
    </form>
  );
}
