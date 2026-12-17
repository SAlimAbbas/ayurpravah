import React from "react";

export const INITIAL_DELEGATE_FORM = {
    title: "Dr.",
    full_name: "",
    email: "",
    phone: "",
    alternate_phone: "",
    gender: "",
    designation: "",
    qualification: "",
    organisation_college: "",
    batch: "",
    city: "",
    state: "",
    country: "India",
    interested_in: [],
    registration_council_no: "",
    gstin: "",
    coupon_code: "",
};

export const GENDER_OPTIONS = ["Male", "Female", "Other"];

export const PROFESSION_OPTIONS = [
    "BAMS Student",
    "Vaidya/Doctor",
    "PG Scholar",
    "Faculty",
    "Researcher",
    "International Delegate",
    "Other",
];

export const INTEREST_OPTIONS = [
    "Conference",
    "International Conclave",
    "Start-up & AI in Healthcare",
    "Vaidya Gurukulam (Workshops)",
    "All",
];

export default function DelegateFormFields({
    formData,
    onChange,
    onToggleInterest,
    compact = false,
}) {
    const inputClass = compact
        ? "w-full text-xs sm:text-sm border border-stone-300 rounded-xl p-2.5 bg-white focus:ring-2 focus:ring-[#164a08]/30 focus:border-[#164a08]"
        : "w-full text-xs sm:text-sm border border-stone-300 rounded-xl p-2.5 sm:p-3 bg-white focus:ring-2 focus:ring-[#164a08]/30 focus:border-[#164a08]";
    const labelClass = compact
        ? "block text-xs sm:text-sm font-sans font-semibold text-[#503323] mb-1"
        : "block text-xs sm:text-sm font-semibold text-[#503323] mb-1";

    return (
        <div className="space-y-3.5 sm:space-y-4">
            {/* Email */}
            <div>
                <label className={labelClass}>Email Address *</label>
                <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={onChange}
                    placeholder="your.email@example.com"
                    className={inputClass}
                    required
                />
            </div>

            {/* Title + Name on Certificate */}
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <div>
                    <label className={labelClass}>Title *</label>
                    <select
                        name="title"
                        value={formData.title}
                        onChange={onChange}
                        className={inputClass}
                        required
                    >
                        <option value="Dr.">Dr.</option>
                        <option value="Vaidya">Vaidya</option>
                        <option value="Prof.">Prof.</option>
                        <option value="Mr.">Mr.</option>
                        <option value="Ms.">Ms.</option>
                    </select>
                </div>

                <div className="sm:col-span-3">
                    <label className={labelClass}>
                        Name on Certificate (Pls Mention Dr./Vaidya) *
                    </label>
                    <input
                        type="text"
                        name="full_name"
                        value={formData.full_name}
                        onChange={onChange}
                        placeholder="e.g. Dr. Anand Sharma"
                        className={inputClass}
                        required
                    />
                </div>
            </div>

            {/* WhatsApp + Alternate Mobile */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                    <label className={labelClass}>WhatsApp Number *</label>
                    <input
                        type="tel"
                        name="phone"
                        value={formData.phone}
                        onChange={onChange}
                        placeholder="+91 98765 43210"
                        className={inputClass}
                        required
                    />
                </div>
                <div>
                    <label className={labelClass}>
                        Alternate Mobile Number
                    </label>
                    <input
                        type="tel"
                        name="alternate_phone"
                        value={formData.alternate_phone}
                        onChange={onChange}
                        placeholder="Optional alternate number"
                        className={inputClass}
                    />
                </div>
            </div>

            {/* Gender + Qualification */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                    <label className={labelClass}>Gender *</label>
                    <select
                        name="gender"
                        value={formData.gender}
                        onChange={onChange}
                        className={inputClass}
                        required
                    >
                        <option value="">Choose Gender</option>
                        {GENDER_OPTIONS.map((g) => (
                            <option key={g} value={g}>
                                {g}
                            </option>
                        ))}
                    </select>
                </div>
                <div>
                    <label className={labelClass}>Qualification *</label>
                    <input
                        type="text"
                        name="qualification"
                        value={formData.qualification}
                        onChange={onChange}
                        placeholder="e.g. BAMS, MD (Ay.), PhD"
                        className={inputClass}
                        required
                    />
                </div>
            </div>

            {/* Profession Radio Grid */}
            <div>
                <label className={labelClass}>Profession *</label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
                    {PROFESSION_OPTIONS.map((prof) => {
                        const checked = formData.designation === prof;
                        return (
                            <label
                                key={prof}
                                className={`flex items-center space-x-2 px-3 py-2 rounded-xl border text-xs sm:text-sm cursor-pointer transition ${
                                    checked
                                        ? "border-[#164a08] bg-[#F7F5EC] text-[#164a08] font-semibold"
                                        : "border-stone-200 bg-white text-[#503323] hover:border-[#164a08]/40"
                                }`}
                            >
                                <input
                                    type="radio"
                                    name="designation"
                                    value={prof}
                                    checked={checked}
                                    onChange={onChange}
                                    required
                                    className="accent-[#164a08]"
                                />
                                <span className="truncate">{prof}</span>
                            </label>
                        );
                    })}
                </div>
            </div>

            {/* Institution + Batch */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                    <label className={labelClass}>
                        Institution / Organization / College *
                    </label>
                    <input
                        type="text"
                        name="organisation_college"
                        value={formData.organisation_college}
                        onChange={onChange}
                        placeholder="College, Hospital, University or Clinic"
                        className={inputClass}
                        required
                    />
                </div>
                <div>
                    <label className={labelClass}>Batch *</label>
                    <input
                        type="text"
                        name="batch"
                        value={formData.batch}
                        onChange={onChange}
                        placeholder="e.g. 2021 / Passed Out"
                        className={inputClass}
                        required
                    />
                </div>
            </div>

            {/* City + State */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                    <label className={labelClass}>City *</label>
                    <input
                        type="text"
                        name="city"
                        value={formData.city}
                        onChange={onChange}
                        placeholder="City"
                        className={inputClass}
                        required
                    />
                </div>
                <div>
                    <label className={labelClass}>State *</label>
                    <input
                        type="text"
                        name="state"
                        value={formData.state}
                        onChange={onChange}
                        placeholder="State"
                        className={inputClass}
                        required
                    />
                </div>
            </div>

            {/* Interested In Checkboxes */}
            <div>
                <label className={labelClass}>Interested In *</label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                    {INTEREST_OPTIONS.map((item) => {
                        const checked = (formData.interested_in || []).includes(
                            item,
                        );
                        return (
                            <label
                                key={item}
                                className={`flex items-center space-x-2.5 px-3 py-2 rounded-xl border text-xs sm:text-sm cursor-pointer transition ${
                                    checked
                                        ? "border-[#164a08] bg-[#F7F5EC] text-[#164a08] font-semibold"
                                        : "border-stone-200 bg-white text-[#503323] hover:border-[#164a08]/40"
                                }`}
                            >
                                <input
                                    type="checkbox"
                                    checked={checked}
                                    onChange={() => onToggleInterest(item)}
                                    className="accent-[#164a08] rounded"
                                />
                                <span>{item}</span>
                            </label>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}
