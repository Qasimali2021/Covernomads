
const Loader = ({ renderChildren, children }) => {
	if (!renderChildren)
		return (
			<div className='flex justify-center items-center vh-100'>
				<i class='fa-solid fa-scroll fa-fade text-[70px]'></i>
			</div>
		);
	else {
		return children;
	}
};

export default Loader;
