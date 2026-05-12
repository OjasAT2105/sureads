import createStore from '@/shared/createStore';

/* global surecookieOnboardingData */

const leadDetails = surecookieOnboardingData?.websiteLeadDetails || {};

const initialState = {
	formData: {
		firstName: leadDetails.firstName || '',
		lastName: leadDetails.lastName || '',
		email: leadDetails.email || '',
		lead: true,
	},
	isProcessingNext: false,
	isProcessingSkip: false,
};

export const {
	StoreProvider: OnboardingStoreProvider,
	useStore: useOnboardingStore,
} = createStore( initialState );
