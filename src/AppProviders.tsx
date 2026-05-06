import { ReactNode } from "react";

import { TRACKLANE_PROVIDER, API_PROVIDER, DATA_PROVIDER, SETTINGS_PROVIDER, PLAYBACK_PROVIDER, PIANOROLL_PROVIDER, MIXER_PROVIDER, MEDIA_PROVIDER } from "contexts/_index";

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <API_PROVIDER>
      <DATA_PROVIDER>
        <SETTINGS_PROVIDER>
          <PLAYBACK_PROVIDER>
            <PIANOROLL_PROVIDER>
              <MIXER_PROVIDER>
                <TRACKLANE_PROVIDER>
                  <MEDIA_PROVIDER>{children}</MEDIA_PROVIDER>
                </TRACKLANE_PROVIDER>
              </MIXER_PROVIDER>
            </PIANOROLL_PROVIDER>
          </PLAYBACK_PROVIDER>
        </SETTINGS_PROVIDER>
      </DATA_PROVIDER>
    </API_PROVIDER>
  );
}
