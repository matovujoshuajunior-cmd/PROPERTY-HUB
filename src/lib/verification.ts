import { supabase } from './supabase';

export const VERIFICATION_FEE = 0; // NOW COMPLETELY FREE

export const VERIFICATION_FIELDS = {
  property: [
    { id: 'landTitle', label: 'Land Title / Certificate Number', required: true },
    { id: 'ownerName', label: 'Registered Owner Name', required: true },
    { id: 'lc1Name', label: 'LC1 Chairperson Name & Contact', required: true },
    { id: 'surveyNumber', label: 'Survey / Plot Number', required: false },
    { id: 'titleDocUrl', label: 'Title Document Link', required: true },
    { id: 'notes', label: 'Additional Notes', required: false, textarea: true }
  ],
  rental: [
    { id: 'landlordName', label: 'Landlord / Owner Name', required: true },
    { id: 'landlordPhone', label: 'Landlord Phone', required: true },
    { id: 'units', label: 'Number of Units', required: false },
    { id: 'proofUrl', label: 'Proof of Ownership Link', required: true },
    { id: 'notes', label: 'Additional Notes', required: false, textarea: true }
  ],
  guesthouse: [
    { id: 'managerName', label: 'Manager / Operator Name', required: true },
    { id: 'managerPhone', label: 'Manager Phone', required: true },
    { id: 'licenseNumber', label: 'Tourism License Number', required: false },
    { id: 'rooms', label: 'Number of Rooms', required: false },
    { id: 'proofUrl', label: 'Proof Link', required: true },
    { id: 'notes', label: 'Additional Notes', required: false, textarea: true }
  ]
};

export async function submitVerificationRequest(
  propertyId: string,
  brokerId: string,
  propertyType: string,
  formData: Record<string, string>
) {
  const { data, error } = await supabase
    .from('property_verification_requests')
    .insert({
      property_id: propertyId,
      broker_id: brokerId,
      submitted_data: formData,
      fee_amount: 0,
      fee_paid: true,
      status: 'pending'
    })
    .select()
    .single();

  if (error) throw error;

  await supabase.from('properties').update({ verification_status: 'pending' }).eq('id', propertyId);

  return data;
}
