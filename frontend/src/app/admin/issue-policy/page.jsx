'use client';
import Breadcrumb from '@/components/@general/Breadcrumb';
import PassengerInfo from '@/components/issue-policy/PassengerInfo';
import PolicyConfirmation from '@/components/issue-policy/PolicyConfirmation';
import PolicyCreated from '@/components/issue-policy/PolicyCreated';
import SearchPolicies from '@/components/issue-policy/SearchPolicies';
import SelectPlan from '@/components/issue-policy/SelectPlan';
import CVNAdminLayout from '@/layout/CVNAdminLayout';
import moment from 'moment';
import { useState } from 'react';

const steps = {
	1: {
		number: 1,
		desc: 'Search',
	},
	2: {
		number: 2,
		desc: 'Select plan',
	},
	3: {
		number: 3,
		desc: "Enter traveller's Information",
	},
	4: {
		number: 4,
		desc: 'Confirm policy details',
	},
	5: {
		number: 5,
		desc: 'Policy created',
	},
};

const IssuePolicy = () => {
	const [currentStep, setCurrentStep] = useState(steps[1]);

	const [policies, setPolicies] = useState();
	const [selectedPolicy, setSelectedPolicy] = useState();
	const [passengerInfo, setPassengerInfo] = useState([]);
	const [travelDetails, setTravelDetails] = useState({
		return: true,
		family: false,
		// from: { label: 'United Arab Emirates | ARE', value: 'ARE' },
		from: { label: 'Country of Departure | DEP', value: 'ARE' },
		to: { label: '', value: '' },
		departureDate: moment().format('YYYY-MM-DD'),
		returnDate: moment().add(1, 'days').format('YYYY-MM-DD'),
		group: false,
		days: 0,
		agencyId: '',
		wholesellerId: '',
		userId: '',
	});
	const [numOfPax, setNumOfPax] = useState({
		children: 0,
		adults: 1,
		seniors: 0,
		superSeniors: 0,
	});
	const [createdPolicy, setCreatedPolicy] = useState();

	const nextStep = () => {
		setCurrentStep(steps[currentStep.number + 1]);
	};

	const prevStep = () => {
		setCurrentStep(steps[currentStep.number - 1]);
	};

	return (
		<CVNAdminLayout>
			<Breadcrumb
				links={[
					{ title: 'Dashboard', href: '/admin/dashboard' },
					{
						title: `Step ${currentStep.number} of 5: ${currentStep.desc}`,
						href: '/admin/issue-policy',
					},
				]}
			/>
			{currentStep.number == 1 ? (
				<SearchPolicies
					travelDetails={travelDetails}
					setTravelDetails={setTravelDetails}
					numOfPax={numOfPax}
					setNumOfPax={setNumOfPax}
					setPolicies={setPolicies}
					setPassengerInfo={setPassengerInfo}
					nextStep={nextStep}
				/>
			) : currentStep.number == 2 ? (
				<SelectPlan
					policies={policies}
					setSelectedPolicy={setSelectedPolicy}
					nextStep={nextStep}
					prevStep={prevStep}
				/>
			) : currentStep.number == 3 ? (
				<PassengerInfo
					travelDetails={travelDetails}
					numOfPax={numOfPax}
					selectedPolicy={selectedPolicy}
					passengerInfo={passengerInfo}
					setPassengerInfo={setPassengerInfo}
					nextStep={nextStep}
					prevStep={prevStep}
				/>
			) : currentStep.number == 4 ? (
				<PolicyConfirmation
					travelDetails={travelDetails}
					setTravelDetails={setTravelDetails}
					numOfPax={numOfPax}
					selectedPolicy={selectedPolicy}
					passengerInfo={passengerInfo}
					setCreatedPolicy={setCreatedPolicy}
					nextStep={nextStep}
					prevStep={prevStep}
				/>
			) : (
				<PolicyCreated
					travelDetails={travelDetails}
					numOfPax={numOfPax}
					selectedPolicy={selectedPolicy}
					passengerInfo={passengerInfo}
					createdPolicy={createdPolicy}
					prevStep={prevStep}
				/>
			)}
		</CVNAdminLayout>
	);
};

export default IssuePolicy;
