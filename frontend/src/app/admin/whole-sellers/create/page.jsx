'use client';
import Breadcrumb from '@/components/@general/Breadcrumb';
import AdminWholeSeller from '@/components/admin-whole-seller/AdminWholeSeller';
import CreateWholeSeller from '@/components/create-wholeseller/CreateWholeSeller';
import CVNAdminLayout from '@/layout/CVNAdminLayout';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useDispatch } from 'react-redux';

const steps = {
	1: {
		number: 1,
		desc: 'Create Wholesaler',
	},
	2: {
		number: 2,
		desc: 'Wholesaler Admin',
	},
};

const CreateUser = () => {
	const [currentStep, setCurrentStep] = useState(steps[1]);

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
					{ title: 'Wholesaler', href: '/admin/whole-sellers' },
					{ title: 'Create Wholesaler', href: '/admin/whole-sellers/create' },
					{
						title: `Step ${currentStep.number} of 5: ${currentStep.desc}`,
						href: '/issue-policy',
					},
				]}
			/>
			{currentStep.number == 1 ? (
				<CreateWholeSeller
					nextStep={nextStep}
					prevStep={prevStep}
				/>
			) : currentStep.number == 2 ? (
				<AdminWholeSeller
					nextStep={nextStep}
					prevStep={prevStep}
				/>
			) : null}
		</CVNAdminLayout>
	);
};

export default CreateUser;
