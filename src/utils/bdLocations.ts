export const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'] as const

export const GENDERS = [
  { value: 'Male', labelBn: 'পুরুষ', labelEn: 'Male' },
  { value: 'Female', labelBn: 'নারী', labelEn: 'Female' },
  { value: 'Other', labelBn: 'অন্যান্য', labelEn: 'Other' },
  { value: 'Prefer not to say', labelBn: 'বলতে ইচ্ছুক নই', labelEn: 'Prefer not to say' },
] as const

export const HOSPITAL_TYPES = [
  'Government Hospital',
  'Private Hospital',
  'Medical College Hospital',
  'Specialized Hospital',
  'Diagnostic Center',
  'Blood Bank',
  'Other',
] as const

export const ORGANIZATION_TYPES = [
  'Blood Donation Organization',
  'Volunteer Organization',
  'NGO',
  'Social Welfare Organization',
  'Student Organization',
  'Community Organization',
  'Other',
] as const

export const RELATIONSHIPS = ['Parent', 'Spouse', 'Sibling', 'Relative', 'Friend', 'Colleague'] as const

export const BD_LOCATIONS: Record<string, Record<string, string[]>> = {
  Dhaka: {
    Dhaka: ['Dhanmondi', 'Mirpur', 'Shahbagh', 'Uttara', 'Gulshan', 'Mohammadpur', 'Panthapath', 'Motijheel'],
    Gazipur: ['Gazipur Sadar', 'Tongi', 'Kaliakoir', 'Sreepur'],
    Narayanganj: ['Narayanganj Sadar', 'Fatullah', 'Siddhirganj', 'Rupganj'],
  },
  Chattogram: {
    Chattogram: ['Panchlaish', 'Kotwali', 'Halishahar', 'Agrabad', 'Pahartali'],
    "Cox's Bazar": ["Cox's Bazar Sadar", 'Teknaf', 'Ukhiya', 'Chakaria'],
    Cumilla: ['Cumilla Sadar', 'Daudkandi', 'Chandina'],
  },
  Rajshahi: {
    Rajshahi: ['Boalia', 'Motihar', 'Shah Makhdum', 'Paba'],
    Bogura: ['Bogura Sadar', 'Sherpur', 'Shibganj'],
  },
  Sylhet: {
    Sylhet: ['Sylhet Sadar', 'South Surma', 'Beanibazar', 'Golapganj'],
    Moulvibazar: ['Moulvibazar Sadar', 'Sreemangal'],
  },
  Khulna: {
    Khulna: ['Khulna Sadar', 'Sonadanga', 'Khalishpur', 'Daulatpur'],
    Jashore: ['Jashore Sadar', 'Benapole'],
  },
  Barishal: {
    Barishal: ['Barishal Sadar', 'Bakerganj', 'Babuganj'],
  },
  Rangpur: {
    Rangpur: ['Rangpur Sadar', 'Gangachara', 'Mithapukur'],
    Dinajpur: ['Dinajpur Sadar', 'Parbatipur'],
  },
  Mymensingh: {
    Mymensingh: ['Mymensingh Sadar', 'Trishal', 'Muktagachha'],
  },
}
