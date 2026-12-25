import { useRef, useState } from "react";
import { Clock, Mail, MapPin, Phone, Printer } from "lucide-react";
import { useT } from "./i18n.jsx";

const gmap = (q) => "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(q);
const OFFICE_HOURS = [
  { days: "Monday – Thursday", office: "09:00 am – 05:30 pm", business: "09:00 am – 01:30 pm" },
  { days: "Friday", office: "09:00 am – 06:00 pm", business: "09:00 am – 01:00 pm" },
];
const FIELD_OFFICES = [
  {
    city: "Karachi",
    address: "State Bank of Pakistan, I.I. Chundrigar Road, Karachi",
    phone: "021-111-727-111",
    fax: "021-99221365",
    email: "smu.ko@sbp.org.pk",
    map: gmap("24.8483051,66.9987575"),
  },
  {
    city: "North Nazimabad",
    address:
      "State Bank of Pakistan Banking Services Corporation (Bank), Block A, North Nazimabad, Shahrah-e-Noor Jahan, Karachi – 74600",
    phone: "021-99005206",
    fax: "021-99260712",
    email: "contact.nno@sbp.org.pk",
    map: gmap("B-279 Shahrah-e-Noor Jahan, Block A North Nazimabad Town, Karachi"),
  },
  {
    city: "Hyderabad",
    address: "Thandi Sarak, Shahrah-e-Fatima Jinnah Road, P.O. Box 210, Hyderabad – 71000",
    phone: "022-9200502",
    fax: "022-9200604",
    email: "info.hyderabad@sbp.org.pk",
    map: gmap("25.3848624,68.3575596"),
  },
  {
    city: "Quetta",
    address:
      "State Bank of Pakistan (SBP) Banking Services Corporation (BSC), Shahra-e-Gulistan, Quetta Cantt.",
    phone: "081-9202786",
    fax: "081-9201518",
    email: "contact.bscqta@sbp.org.pk",
    map: gmap("30.2018468,67.0181593"),
  },
  {
    city: "Lahore",
    address: "SBP Banking Services Corporation, 54 – Shahrah-e-Quaid-e-Azam, Lahore – 54000",
    phone: "042-99022000",
    fax: "042-99210440",
    email: "contact-sbpbscLhr@sbp.org.pk",
    map: gmap("31.5631042,74.3161171"),
  },
  {
    city: "Faisalabad",
    address:
      "State Bank of Pakistan – Banking Services Corporation, M.A. Jinnah Road, Faisalabad – 38000",
    phone: "041-9200444",
    fax: "041-9200412",
    email: "SBPBSC.FSD@sbp.org.pk",
    map: "https://maps.app.goo.gl/RYQaoUCdzJe2HLmd7",
  },
  {
    city: "Sialkot",
    address:
      "State Bank of Pakistan Banking Services Corporation, Allama Iqbal Road, Opposite Cantonment Plaza, Sialkot Cantt",
    phone: "052-9250350",
    fax: "052-9250353",
    email: "contact.skt@sbp.org.pk",
    map: "https://maps.app.goo.gl/CHEt3X4uzwhazn5MA",
  },
  {
    city: "Gujranwala",
    address: "Trust Plaza, Model Town, Gujranwala – 52250",
    phone: "055-9200305-202",
    fax: "055-9200309",
    email: "contact.gujranwala@sbp.org.pk",
    map: gmap("32.1745825,74.1834916"),
  },
  {
    city: "Multan",
    address: "State Bank of Pakistan, SBP BSC, Pul Mauj Darya, Multan – 60000",
    phone: "061-9200581",
    fax: "061-9200591",
    email: "MUL.Broadcast@sbp.org.pk",
    map: gmap("30.2017784,71.454888"),
  },
  {
    city: "Bahawalpur",
    address: "25-C Shabbir Shaheed Road, Model Town 'A', Bahawalpur",
    phone: "062-9255040-45",
    fax: "062-9255037",
    email: "Contact.Bahawalpur@sbp.org.pk",
    map: "https://maps.app.goo.gl/c7bhNPmEhSi3FSNx6",
  },
  {
    city: "Islamabad",
    address: "SBP BSC (Bank), Ataturk Avenue, G-5/2, Islamabad, P.O. Box No. 1062",
    phone: "051-9078100",
    fax: "051-9204991",
    email: "Contact.Islamabadoffice@sbp.org.pk",
    map: gmap("State Bank of Pakistan Islamabad"),
  },
  {
    city: "Rawalpindi",
    address: "State Bank of Pakistan Banking Services Corporation, The Mall, Rawalpindi",
    phone: "051-9270761-70",
    fax: "051-9270758",
    email: "Rwp.Info@sbp.org.pk",
    map: "https://maps.app.goo.gl/Xg9B1CS2BxrxQshW9",
  },
  {
    city: "Peshawar",
    address: "Saddar Road, Peshawar Cantonment, Peshawar – 25000",
    phone: "091-9211964",
    fax: "091-9211963",
    email: "info.psh@sbp.org.pk",
    map: "https://maps.app.goo.gl/kCNbfPnjHkiscfqU9",
  },
  {
    city: "D. I. Khan",
    address: "SBP BSC (Bank), Shami Road, Cantt, Dera Ismail Khan",
    phone: "0966-920043",
    fax: "0966-920044",
    email: "contact.dik@sbp.org.pk",
    map: "https://maps.app.goo.gl/whCVbndJGufLsqaP9",
  },
  {
    city: "Muzaffarabad",
    address: "SBP BSC (Bank) Muzaffarabad, Upper Chattar, Muzaffarabad, AJK, P.O. Box No. 219",
    phone: "05822-921151, 921152, 921154",
    fax: "05822-921671",
    email: "sbpbsc.muzaffarabad@sbp.org.pk",
    map: gmap("34.3446804,73.4686605"),
  },
  {
    city: "Sukkur",
    address: "State Bank of Pakistan, Banking Services Corporation, Eid Gah Road, Sukkur",
    phone: "071-9310260",
    fax: "071-9310259",
    email: "afu.suk@sbp.org.pk",
    map: "https://maps.app.goo.gl/DNEYnUYipx6YLp2H6",
  },
];

// The Karachi office on I.I. Chundrigar Road is the head office; the footer
// contact block reads from it so it can never drift from the official record.
export const HEAD_OFFICE = FIELD_OFFICES[0];

export default function FieldOfficesSection() {
  const t = useT();
  const [selected, setSelected] = useState(0);
  const detailRef = useRef(null);
  const office = FIELD_OFFICES[selected];

  const pick = (i) => {
    setSelected(i);
    // On small screens the detail card sits below the fold — bring it up.
    if (window.matchMedia("(max-width: 640px)").matches) {
      detailRef.current?.scrollIntoView({ block: "start" });
    }
  };

  return (
    <div>
      <div className="text-center mb-6">
        <h2 className="text-2xl font-bold text-[#0b3b26]">{t("Field offices")}</h2>
        <p className="text-sm text-slate-600 mt-2">
          {t("The Bank has established 16 offices as follows. Select a city to see its full address, phone number, and timings.")}
        </p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 mb-8">
        {FIELD_OFFICES.map((o, i) => {
          const active = i === selected;
          return (
            <button
              key={o.city}
              onClick={() => pick(i)}
              aria-pressed={active}
              className={
                "px-3 py-4 rounded-xl border-2 bg-white text-center transition-all duration-200 " +
                (active
                  ? "border-emerald-600 shadow-md -translate-y-0.5"
                  : "border-slate-200 hover:border-emerald-300 hover:shadow-sm hover:-translate-y-0.5")
              }
            >
              <span className={"block text-sm font-semibold " + (active ? "text-emerald-800" : "text-[#0b3b26]")}>
                {t(o.city)}
              </span>
            </button>
          );
        })}
      </div>

      <div ref={detailRef} className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm scroll-mt-20">
        <div className="flex items-center gap-3 mb-5">
          <span className="w-9 h-9 rounded-full bg-[#0b5d3b] text-white flex items-center justify-center text-sm font-bold shrink-0">
            {selected + 1}
          </span>
          <div>
            <h3 className="font-bold text-[#0b3b26] text-lg leading-tight">{t(office.city)}</h3>
            <p className="text-xs text-slate-500">{t("SBP-BSC Field Office")}</p>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-5">
          <div className="space-y-3.5">
            <div className="flex gap-2.5">
              <MapPin className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide">{t("Address")}</p>
                <p className="text-sm text-slate-700 leading-relaxed">{office.address}</p>
              </div>
            </div>
            <div className="flex gap-2.5">
              <Phone className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide">{t("Phone (PABX)")}</p>
                <a href={"tel:" + (office.phone.match(/^\d{3,5}-\d{5,7}/)?.[0] ?? office.phone.split(",")[0]).replace(/[^\d+]/g, "")} className="text-sm text-slate-700 hover:text-emerald-700">
                  {office.phone}
                </a>
              </div>
            </div>
            <div className="flex gap-2.5">
              <Printer className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide">{t("Fax")}</p>
                <p className="text-sm text-slate-700">{office.fax}</p>
              </div>
            </div>
            <div className="flex gap-2.5">
              <Mail className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide">{t("Email")}</p>
                <a href={"mailto:" + office.email} className="text-sm text-slate-700 hover:text-emerald-700 break-all">
                  {office.email}
                </a>
              </div>
            </div>
          </div>

          <div>
            <p className="flex items-center gap-2 text-xs font-semibold text-slate-400 uppercase tracking-wide mb-2">
              <Clock className="w-4 h-4 text-emerald-700" /> {t("Bank timings")}
            </p>
            <div className="overflow-hidden rounded-lg border border-slate-200">
              <table className="w-full text-xs sm:text-sm">
                <thead className="bg-slate-50 text-slate-500">
                  <tr>
                    <th className="text-left font-semibold px-3 py-2">{t("Days")}</th>
                    <th className="text-left font-semibold px-3 py-2">{t("Business hours")}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {OFFICE_HOURS.map((h) => (
                    <tr key={h.days}>
                      <td className="px-3 py-2">{t(h.days)}</td>
                      <td className="px-3 py-2">{h.business}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <a
              href={office.map}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-emerald-700 border border-emerald-200 hover:bg-emerald-50 rounded-lg px-3.5 py-2 transition-colors"
            >
              <MapPin className="w-4 h-4" /> {t("View on Google Maps")}
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
