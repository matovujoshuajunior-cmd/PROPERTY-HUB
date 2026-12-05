import { supabase } from './supabase';

export const VERIFICATION_FEE = 5000;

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
  formData: Record<string, string>,
  walletBalance: number
) {
  if (walletBalance < VERIFICATION_FEE) {
    throw new Error(`Insufficient wallet balance. Verification costs ${VERIFICATION_FEE.toLocaleString()} UGX.`);
  }

  // Deduct wallet
  const { error: walletError } = await supabase.rpc('deduct_wallet', {
    p_user_id: brokerId,
    p_amount: VERIFICATION_FEE,
    p_type: 'verification_fee',
    p_reference: propertyId,
    p_description: 'Property verification fee'
  });

  if (walletError) throw new Error(walletError.message || 'Wallet deduction failed');

  // Create verification request
  const { data, error } = await supabase
    .from('property_verification_requests')
    .insert({
      property_id: propertyId,
      broker_id: brokerId,
      submitted_data: formData,
      fee_amount: VERIFICATION_FEE,
      fee_paid: true,
      status: 'pending'
    })
    .select()
    .single();

  if (error) throw error;

  // Update property status
  await supabase
    .from('properties')
    .update({ verification_status: 'pending' })
    .eq('id', propertyId);

  return data;
}

export async function getMyVerificationRequests(brokerId: string) {
  const { data, error } = await supabase
    .from('property_verification_requests')
    .select('*, properties(title, property_type, verification_status)')
    .eq('broker_id', brokerId)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data || [];
}
