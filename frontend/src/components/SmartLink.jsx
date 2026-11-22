import { Link } from 'react-router-dom';

// A link that works for pages of this site ("/menu"), outside websites ("https://...") and "#".
const SmartLink = ({ to = '#', children, ...props }) => {
  if (/^(https?:)?\/\//i.test(to) || /^(mailto|tel):/i.test(to)) {
    const web = /^https?:/i.test(to);
    return (
      <a href={to} {...(web ? { target: '_blank', rel: 'noopener noreferrer' } : {})} {...props}>
        {children}
      </a>
    );
  }
  if (!to || to === '#') {
    return (
      <a href="#" onClick={(e) => e.preventDefault()} {...props}>
        {children}
      </a>
    );
  }
  return (
    <Link to={to} {...props}>
      {children}
    </Link>
  );
};

export default SmartLink;
