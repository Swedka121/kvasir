import { cn } from 'cn';

function Spinner({ className, ...props }: React.ComponentProps<'svg'>) {
  return (
    <svg
      data-slot="spinner"
      role="status"
      aria-label="Loading"
      viewBox="0 0 1000 1000"
      className={cn('size-16 animate-pulse', className)}
      {...props}
    >
      <defs>
        <linearGradient
          id="spinner-gradient-bottom"
          x1="190.55"
          y1="724.441"
          x2="812.604"
          y2="724.441"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0.1307" stopColor="#fdc99d" />
          <stop offset="0.8826" stopColor="#f34c2a" />
        </linearGradient>
        <linearGradient
          id="spinner-gradient-top"
          x1="207.322"
          y1="396.631"
          x2="512.709"
          y2="396.631"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0" stopColor="#fed7aa" />
          <stop offset="0.8" stopColor="#f65530" />
          <stop offset="1" stopColor="#f43412" />
        </linearGradient>
      </defs>
      <path
        d="M221.613 634.154 C219.845 634.454 190.55 654.511 190.55 654.511 C190.55 654.511 357.365 819.056 500 814.639 C642.635 810.223 812.604 654.511 812.604 654.511 L775.342 634.154 Z"
        fill="url(#spinner-gradient-bottom)"
      />
      <path
        d="M497.393 93.576 C497.393 93.576 399.396 98.263 332.868 198.739 C266.34 299.216 317.316 336.084 235.165 488.574 C153.015 641.065 278.812 699.687 278.812 699.687 L503.971 219.478 L512.709 204.602 Z"
        fill="url(#spinner-gradient-top)"
      />
      <path
        d="M499.8 93.9 C499.8 93.9 620.036 110.477 667.269 206.194 C714.503 301.911 695.466 284.769 715.005 335.976 C734.544 387.183 754.663 462.413 775.342 500 C796.021 537.587 805.62 589.101 785.473 626.197 C765.325 663.293 725.712 700.443 685.29 692.612 C644.868 684.781 590.553 692.82 574.315 703.462 C558.077 714.104 499.8 728.487 499.8 728.487 C499.8 728.487 407.628 698.298 384.099 703.462 C360.569 708.626 292.437 717.56 269.761 692.612 C247.085 667.664 235.702 611.432 288.365 540.09 C341.028 468.748 341.396 416.446 341.396 416.446 C341.396 416.446 341.215 345.388 399.219 313.247 C457.223 281.105 508.752 233.263 506.272 206.194 C503.792 179.125 450.117 85.751 499.8 93.9 Z"
        fill="#261f30"
      />
    </svg>
  );
}

export { Spinner };
