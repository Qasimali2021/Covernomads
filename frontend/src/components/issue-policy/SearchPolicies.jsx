import CustomButton from '@/components/@general/CustomButton';
import Input from '@/components/@general/Input';
import {
	COUNTRIES,
	DESTINATION_COUNTRIES,
	SANCTIONED_COUNTRIES,
} from '@/countriesList';
import networkRequest from '@/utilities/networkRequest';
import moment from 'moment';
import { usePathname } from 'next/navigation';
import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import Select from 'react-select';
import CustomDateInput from '../@general/CustomDateInput';
import CustomRadioButton from '../@general/CustomRadioButton';

const SearchPolicies = ({
	travelDetails,
	setTravelDetails,
	numOfPax,
	setNumOfPax,
	setPolicies,
	setPassengerInfo,
	nextStep,
}) => {
	const url = usePathname();
	const [urlState, setUrlState] = useState(url);
	const [loading, setLoading] = useState(false);
	const [agencies, setAgencies] = useState([]);
	const [allAgencies, setAllAgencies] = useState([]);
	const [users, setUsers] = useState([]);
	const [wholesellers, setWholesellers] = useState([]);

	const onPaxChange = (e) => {
		const { name, value } = e?.target;
		setNumOfPax({ ...numOfPax, [name]: value });
	};

	const getWholesalers = async () => {
		const { wholesellers } = await networkRequest({
			method: 'GET',
			url: 'cvn-admins/wholesellers',
		});
		setWholesellers(wholesellers);
	};
	const getAgencies = async () => {
		await networkRequest({
			method: 'GET',
			url: `wholesellers/allagencies${
				travelDetails.wholesellerId
					? `?wholesellerId=${travelDetails.wholesellerId}`
					: ''
			}`,
		})
			.then((res) => {
				setAgencies(res?.agencies);
			})
			.catch((err) => {
				console.log(err);
			});
	};

	const getAllUsers = async () => {
		await networkRequest({
			method: 'GET',
			url: `users/allusersforadmin${
				travelDetails.agencyId ? `?agencyID=${travelDetails.agencyId}` : ''
			}`,
		})
			.then((res) => {
				setUsers(res?.users);
			})
			.catch((err) => {
				console.log(err);
			});
	};
	const getAllAgencies = async () => {
		await networkRequest({
			method: 'GET',
			url: `wholesellers/allagencies`,
		})
			.then((res) => {
				setAllAgencies(res?.agencies);
			})
			.catch((err) => {
				console.log(err);
			});
	};

	useEffect(() => {
		if (urlState.startsWith('/wholesaler')) {
			getAllAgencies();
		}
		if (urlState.startsWith('/admin')) {
			getWholesalers();
		}
	}, []);

	useEffect(() => {
		if (urlState.startsWith('/admin') || urlState.startsWith('/wholesaler')) {
			getAgencies();
		}
	}, [travelDetails]);
	useEffect(() => {
		getAllUsers();
	}, [travelDetails.agencyId]);
	useEffect(() => {
		if (users.length === 1) {
			setTravelDetails({ ...travelDetails, userId: users[0].userId });
		}
	}, [users]);

	const changeHandler = (e) => {
		const { name, value } = e?.target;
		setTravelDetails({ ...travelDetails, [name]: value });
	};

	const validateForm = () => {
		if (travelDetails.family) {
			let adults = parseInt(numOfPax.adults) +
			parseInt(numOfPax.seniors) +
			parseInt(numOfPax.superSeniors);
				
			if (adults != 2 && (numOfPax.children < 1 || adults < 1 || adults > 2)){
				toast.error(
					`Family must have at least 1 chidldren and 1 adult or 2 adults!`
				);
				return false;
			}
		}
		if (travelDetails.departureDate == '') {
			toast.error('Departure date is required.');
			return false;
		}
		if (
			moment(travelDetails.departureDate).isBefore(
				moment().format('YYYY-MM-DD')
			)
		) {
			toast.error('Departure date cannot be before todays date.');
			return false;
		}
		if (travelDetails.return && travelDetails.returnDate == '') {
			toast.error('Return date is required for return trips.');
			return false;
		}
		if (
			travelDetails.return &&
			moment(travelDetails.departureDate).isAfter(
				moment(travelDetails.returnDate)
			)
		) {
			toast.error('Departure date cannot be after return date.');
			return false;
		}
		if (
			!moment(travelDetails.departureDate).isBetween(
				moment(moment().subtract(1, 'day').format('YYYY-MM-DD')),
				moment().add(180, 'days')
			)
		) {
			toast.error('Departure date must be within 180 days from today.');
			return false;
		}
		if (
			moment(travelDetails.returnDate).diff(
				moment(travelDetails.departureDate),
				'days'
			) > 365
		) {
			toast.error('Return date must be within 365 days of departure date.');
			return false;
		}
		return true;
	};

	const searchPolicies = async () => {
		if (!validateForm()) return;
		setPolicies();
		setPassengerInfo([]);
		const tripDuration = !travelDetails.return
			? 1
			: moment(travelDetails.returnDate).diff(
					moment(travelDetails.departureDate),
					'days'
			  ) + 1;
		const { products, error } = await networkRequest({
			method: 'POST',
			url: urlState.startsWith('/admin/')
				? 'policies/get-allproducts'
				: 'policies/get-products',
			body: {
				returnTrip: travelDetails.return,
				duration: tripDuration,
				destinationCountry: travelDetails.to.value,
				numOfPax: numOfPax,
				family: travelDetails.family,
				wholeseller: travelDetails.wholesellerId,
				agencyId: travelDetails.agencyId,
				userId: users.length === 1 ? users[0].userId : travelDetails.userId,
			},
			loadingStateSetter: setLoading,
		});
		if (error) return;
		setPolicies(products);
		nextStep();
	};
	useEffect(() => {
		setUrlState(url);
	}, [url]);

	const handleDaysChange = (event) => {
		const newDate = moment(
			event.target.value === '' ||
				event.target.value === '0' ||
				event.target.value.startsWith('0')
				? moment(travelDetails.departureDate).add(
						event.target.value.startsWith('0') ? 0 : event.target.value,
						'days'
				  )
				: moment(travelDetails.departureDate).add(event.target.value, 'days') -
						1
		).format('YYYY-MM-DD');
		setTravelDetails({
			...travelDetails,
			days: event.target.value,
			returnDate: newDate,
		});
	};

	const handleReturnDateChange = (e) => {
		setTravelDetails({
			...travelDetails,
			returnDate: e,
			days: moment(e).diff(moment(travelDetails.departureDate), 'days') + 1,
		});
	};

	return (
		<React.Fragment>
			<h2 className='text-4xl font-bold leading-7 text-gray-900 mb-5'>
				Travel Details
			</h2>
			<div className='row mb-4'>
				{urlState.startsWith('/admin') && (
					<>
						<div className='col-md-4'>
							<Input
								name='wholesellerId'
								type='select'
								label='Select Wholesaler'
								placeholder='Select any'
								options={[
									...(wholesellers?.map((wholeseller) => ({
										label: wholeseller.name,
										value: wholeseller._id,
									})) || []),
								]}
								value={travelDetails?.wholesellerId}
								onChange={changeHandler}
							/>
						</div>
						<div className='col-md-4'>
							<Input
								name='agencyId'
								type='select'
								label='Select Agency'
								// selectClasses='w-60 mt-3'
								placeholder='Select any'
								options={[
									...(agencies
										?.filter(
											(agency) =>
												!travelDetails.wholesellerId ||
												agency.wholeseller === travelDetails.wholesellerId
										)
										.map((agency) => ({
											label: agency.name,
											value: agency.agencyId,
										})) || []),
								]}
								value={travelDetails?.agencyId}
								onChange={changeHandler}
							/>
						</div>
						<div className='col-md-4'>
							<Input
								name='userId'
								type='select'
								label='Select User'
								// selectClasses='w-60 mt-3'
								placeholder='Select any'
								options={[
									...(users
										?.filter(
											(user) =>
												!travelDetails.agencyId ||
												user.agency === travelDetails.agencyId
										)
										.map((user) => ({
											label: user.username,
											value: user.userId,
										})) || []),
								]}
								value={travelDetails?.userId}
								onChange={changeHandler}
							/>
						</div>
					</>
				)}
				{urlState.startsWith('/wholesaler') && (
					<>
						<div className='col-md-4'>
							<Input
								name='agencyId'
								type='select'
								label='Select Agency'
								// selectClasses='w-60 mt-3'
								placeholder='Select any'
								options={[
									...(allAgencies.map((agency) => ({
										label: agency.name,
										value: agency.agencyId,
									})) || []),
								]}
								value={travelDetails?.agencyId}
								onChange={changeHandler}
							/>
						</div>
						<div className='col-md-4'>
							<Input
								name='userId'
								type='select'
								label='Select User'
								// selectClasses='w-60 mt-3'
								placeholder='Select any'
								options={[
									...(users
										?.filter(
											(user) =>
												!travelDetails.agencyId ||
												user.agency === travelDetails.agencyId
										)
										.map((user) => ({
											label: user.username,
											value: user.userId,
										})) || []),
								]}
								value={travelDetails?.userId}
								onChange={changeHandler}
							/>
						</div>
					</>
				)}
			</div>
			<div className='row'>
				<div className='col-md-3'>
					<CustomRadioButton
						name='return'
						label='One-way'
						checked={!travelDetails.return}
						disabled={travelDetails.isInbound}
						onChange={() =>
							setTravelDetails({
								...travelDetails,
								return: false,
								returnDate: moment(travelDetails.departureDate)
									.add(1, 'days')
									.format('YYYY-MM-DD'),
							})
						}
					/>
				</div>
				<div className='col-md-3'>
					<CustomRadioButton
						name='return'
						label='Return'
						checked={travelDetails.return}
						onChange={() =>
							setTravelDetails({ ...travelDetails, return: true })
						}
					/>
				</div>
				<div className='col-md-2 flex items-center justify-center'>
					<input
						type='checkbox'
						className='w-5 h-5'
						checked={travelDetails.isInbound}
						disabled={travelDetails.family}
						onChange={(e) => {
							const prevTo = travelDetails.to;
							const prevFrom = travelDetails.from;
							setTravelDetails({
								...travelDetails,
								...(e?.target?.checked && { return: true }),
								isInbound: e?.target?.checked,
								// to: e?.target?.checked ? prevFrom : { label: '', value: '' },
								to: e?.target?.checked && {
									label: 'United Arab Emirates | ARE',
									value: 'ARE',
								},
								// from: e?.target?.checked ? { label: '', value: '' } : prevTo,
								from: !e?.target?.checked && {
									label: 'Country of Departure | DEP',
									value: 'ARE',
								},
							});
						}}
					/>
					<label className='w-full py-4 ms-2 block text-gray-500 text-md font-medium uppercase cursor-pointer select-none'>
						Inbound Product
					</label>
				</div>
				<div className='col-md-2 flex items-center justify-center'>
					<input
						type='checkbox'
						className='w-5 h-5'
						checked={travelDetails.family}
						onChange={(e) => {
							// const prevTo = travelDetails.to;
							// const prevFrom = travelDetails.from;
							setTravelDetails({
								...travelDetails,
								...(e?.target?.checked && { isInbound: false, group: false }),
								family: e?.target?.checked,
								to: { label: 'Worldwide', value: 'Worldwide' }, // Family can be only outbound and worldwide
								from:
									// e?.target?.checked && travelDetails.isInbound
									// 	? prevTo
									// 	: prevFrom,
									{
										label: 'Country of Departure | DEP',
										value: 'ARE',
									},
							});
						}}
					/>
					<label className='w-full py-4 ms-2 block text-gray-500 text-md font-medium uppercase cursor-pointer select-none'>
						Family
					</label>
				</div>
				<div className='flex flex-col item-center justify-center col-md-2 space-y-0 gap-0 pt-[18px]'>
					<div className=' flex items-center justify-center'>
						<input
							type='checkbox'
							className='w-5 h-5'
							checked={travelDetails.group}
							onChange={(e) => {
								setTravelDetails({
									...travelDetails,
									...(e?.target?.checked && { family: false }),
									group: e?.target?.checked,
								});
							}}
						/>
						<label className='w-full ms-2 block text-gray-500 text-md font-medium uppercase cursor-pointer select-none'>
							Group
						</label>
					</div>
					<p className='text-red-500 text-[13px] font-medium text-nowrap'>
						To issue group Policy, Click this box
					</p>
				</div>

				<div className='col-md-6 mb-4'>
					<label className='block text-gray-500 text-xs font-medium uppercase mb-2'>
						From
					</label>
					<Select
						classNamePrefix='react-select-container'
						value={travelDetails.from}
						options={COUNTRIES.map((country) => {
							return {
								label: `${country.name} | ${country.code}`,
								value: country.code,
							};
						})}
						onChange={(from) =>
							setTravelDetails({ ...travelDetails, from: from })
						}
						isDisabled={!travelDetails?.isInbound}
					/>
				</div>
				<div className='col-md-6 mb-4'>
					<label className='block text-gray-500 text-xs font-medium uppercase mb-2'>
						To
					</label>
					<Select
						classNamePrefix='react-select-container'
						options={DESTINATION_COUNTRIES.filter(
							(country) => country.code !== travelDetails.from.value
						)
							.filter(
								(country) =>
									!SANCTIONED_COUNTRIES.find(
										(sancCountry) => sancCountry.code == country.code
									)
							)
							.filter(
								(country) =>
									!(
										travelDetails.family &&
										(country.code === 'SCH' ||
											country.code === 'Worldwide EXCL - USA, CAN')
									)
							)
							.map((country) => {
								return {
									label: `${country.name}`,
									value: country.code,
								};
							})}
						value={travelDetails.to}
						onChange={(to) => setTravelDetails({ ...travelDetails, to: to })}
						isDisabled={travelDetails?.isInbound}
					/>
				</div>
				<div className='col-md-6'>
					<CustomDateInput
						label='Departure date'
						sublabel='DD/MM/YYYY'
						min={moment().format('YYYY-MM-DD')}
						max={moment().add(180, 'days').format('YYYY-MM-DD')}
						value={travelDetails.departureDate}
						onChange={(e) => {
							setTravelDetails({
								...travelDetails,
								departureDate: e,
								returnDate: moment(e).add(1, 'days').format('YYYY-MM-DD'),
							});
						}}
						required
					/>
				</div>
				<div className='col-md-6'>
					{travelDetails.return && (
						<CustomDateInput
							label='Return date'
							sublabel='DD/MM/YYYY'
							min={moment(travelDetails.departureDate).format('YYYY-MM-DD')}
							max={moment(travelDetails.departureDate)
								.add(364, 'days')
								.format('YYYY-MM-DD')}
							value={travelDetails.returnDate}
							onChange={(e) => handleReturnDateChange(e)}
							required
						/>
					)}
				</div>
			</div>
			<hr class='border-t border-gray-400 mb-4' />
			<div className='row'>
				<h3 className='text-2xl col-md-6 font-bold leading-7 text-gray-900 mb-5'>
					Number of Passengers
				</h3>
				<div className='text-xl col-md-6 leading-7 text-gray-900 mb-5'>
					<Input
						name='days'
						type='number'
						label='No of Days'
						min={1}
						value={!travelDetails?.return ? 7 : travelDetails.days}
						disabled={!travelDetails?.return}
						onChange={handleDaysChange}
						regex='^[0-9]{1,3}$'
					/>
				</div>
			</div>
			<div className='row'>
				<div className='col-md-3'>
					<Input
						name='superSeniors'
						type='select'
						label='Senior Plus'
						sublabel='(81 years - 85 years)'
						options={Array.from(
							{ length: travelDetails?.group ? 101 : 11 },
							(v, i) => {
								return {
									label: i,
									value: i,
								};
							}
						)}
						placeholder='Select number of passengers'
						value={numOfPax?.superSeniors}
						onChange={onPaxChange}
					/>
				</div>
				<div className='col-md-3'>
					<Input
						name='seniors'
						type='select'
						label='Seniors'
						sublabel='(76 years - 80 years)'
						options={Array.from(
							{ length: travelDetails?.group ? 101 : 11 },
							(v, i) => {
								return {
									label: i,
									value: i,
								};
							}
						)}
						placeholder='Select number of passengers'
						value={numOfPax?.seniors}
						onChange={onPaxChange}
					/>
				</div>
				<div className='col-md-3'>
					<Input
						name='adults'
						type='select'
						label='Adults'
						sublabel='(18 years - 75 years)'
						options={Array.from(
							{ length: travelDetails?.group ? 101 : 11 },
							(v, i) => {
								return {
									label: i,
									value: i,
								};
							}
						)}
						placeholder='Select number of passengers'
						value={numOfPax?.adults}
						onChange={onPaxChange}
					/>
				</div>
				<div className='col-md-3'>
					<Input
						name='children'
						type='select'
						label='Children'
						sublabel='(1 day - 17 years)'
						options={Array.from(
							{ length: travelDetails?.group ? 101 : 11 },
							(v, i) => {
								return {
									label: i,
									value: i,
								};
							}
						)}
						placeholder='Select number of passengers'
						value={numOfPax?.children}
						onChange={onPaxChange}
					/>
				</div>
			</div>
			<div className='row d-flex justify-content-end mt-4'>
				<div className='col-md-4'>
					<CustomButton
						label='View Plans'
						iconClass='fa-arrow-right'
						iconPosition='end'
						onClick={searchPolicies}
						loading={loading}
						disabled={
							travelDetails.departureDate == '' ||
							travelDetails.to.value == '' ||
							travelDetails.from.value == '' ||
							(urlState.startsWith('/wholesaler/') &&
								(!travelDetails.agencyId || !travelDetails.userId)) ||
							(urlState.startsWith('/admin/') &&
								(!travelDetails.wholesellerId || !travelDetails.agencyId))
						}
					/>
				</div>
			</div>
		</React.Fragment>
	);
};

export default SearchPolicies;
