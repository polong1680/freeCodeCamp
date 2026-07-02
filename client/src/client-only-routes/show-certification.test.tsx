import React from 'react';
import { render, screen } from '@testing-library/react';
import {
  describe,
  it,
  expect,
  vi,
  beforeAll,
  afterEach,
  afterAll
} from 'vitest';
import { Provider } from 'react-redux';
import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';

import { createStore } from '../redux/create-store';
import { initialState } from '../redux';
import ShowCertification from './show-certification';

vi.mock('../utils/get-words');

const CERT_SLUG = 'responsive-web-design';
const USERNAME = 'certifieduser';
const PATHNAME = `/certification/${USERNAME}/${CERT_SLUG}`;

const certData = {
  username: USERNAME,
  name: 'Certified User',
  certSlug: CERT_SLUG,
  certTitle: 'Legacy Responsive Web Design',
  completionTime: 300,
  date: new Date('2018-08-03').getTime()
};

const server = setupServer(
  http.get(`*/certificate/showCert/${USERNAME}/${CERT_SLUG}`, () =>
    HttpResponse.json(certData)
  )
);

beforeAll(() => server.listen());
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

const certifiedUserProfile = {
  username: USERNAME,
  completedChallenges: [],
  isDonating: true
};

const completedFetchState = { pending: false, complete: true, errored: false };

function makeStore(
  sessionUser: object | null,
  otherUser: object | null = null
) {
  return createStore({
    app: {
      ...initialState,
      user: { sessionUser, otherUser },
      userFetchState: completedFetchState
    }
  });
}

const defaultProps = {
  username: USERNAME,
  certSlug: CERT_SLUG,
  location: { pathname: PATHNAME }
};

describe('<ShowCertification />', () => {
  it("renders cert details when viewing someone else's cert", async () => {
    const store = makeStore(null, certifiedUserProfile);

    render(
      <Provider store={store}>
        <ShowCertification {...defaultProps} />
      </Provider>
    );

    expect(
      await screen.findByTestId('successful-completion')
    ).toBeInTheDocument();
    expect(screen.getByTestId('certification-title')).toBeInTheDocument();
    expect(screen.getByTestId('issue-date')).toBeInTheDocument();
  });

  it("hides share buttons when viewing someone else's cert", async () => {
    const store = makeStore(null, certifiedUserProfile);

    render(
      <Provider store={store}>
        <ShowCertification {...defaultProps} />
      </Provider>
    );

    await screen.findByTestId('certification-title');
    expect(screen.queryByTestId('linkedin-share-btn')).not.toBeInTheDocument();
    expect(screen.queryByTestId('twitter-share-btn')).not.toBeInTheDocument();
  });

  it('renders cert details when viewing your own cert', async () => {
    const store = makeStore(certifiedUserProfile);

    render(
      <Provider store={store}>
        <ShowCertification {...defaultProps} />
      </Provider>
    );

    expect(
      await screen.findByTestId('successful-completion')
    ).toBeInTheDocument();
    expect(screen.getByTestId('certification-title')).toBeInTheDocument();
  });

  it('shows share buttons when viewing your own cert', async () => {
    const store = makeStore(certifiedUserProfile);

    render(
      <Provider store={store}>
        <ShowCertification {...defaultProps} />
      </Provider>
    );

    expect(await screen.findByTestId('linkedin-share-btn')).toBeInTheDocument();
    expect(screen.getByTestId('twitter-share-btn')).toBeInTheDocument();
  });
});
