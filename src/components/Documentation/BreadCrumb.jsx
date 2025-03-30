'use client';

import { ChevronRight } from 'lucide-react';
import React from 'react';

function Breadcrumb({ path }) {
  return (
    <div className="flex items-center flex-wrap">
      {path.map((segment, index) => {
        // If it's the last item (the file itself), render it differently
        if (index === path.length - 1) {
          return (
            <span
              key={index}
              className="text-whatsapp-primaryGreen font-medium"
            >
              {segment}
            </span>
          );
        }

        // Otherwise render as a link with a separator
        return (
          <React.Fragment key={index}>
            <a
              href="#"
              className="text-white hover:text-whatsapp-primaryGreen"
              onClick={(e) => e.preventDefault()}
            >
              {segment}
            </a>
            <ChevronRight className="h-4 w-4 mx-2 text-whatsapp-disabledGray" />
          </React.Fragment>
        );
      })}
    </div>
  );
}

export default Breadcrumb;
