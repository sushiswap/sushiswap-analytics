import { AppShell, GainersList } from "app/components";
import { gainersQuery, getApollo, getGainers, useInterval } from "app/core";

import { Container, Pagination } from "@material-ui/core"; 
import Head from "next/head";
import React, { useState, useMemo } from "react";
import { useQuery } from "@apollo/client";

const ITEMS_PER_PAGE = 10; 

function GainersPage() {
  const { data } = useQuery(gainersQuery);
  const [page, setPage] = useState(1);

  useInterval(() => {
    getGainers();
  }, 60000);

  const filteredPairs = useMemo(() => {
    if (!data?.pairs) return [];
    return data.pairs.filter((pair) => {
      const positiveFees = Math.sign(pair.feesUSDGained - pair.feesUSDGainedYesterday) > 0;
      const positiveReserve = Math.sign(pair.reserveUSDGained) > 0;
      return positiveReserve && positiveFees;
    });
  }, [data]);

  const paginatedPairs = useMemo(() => {
    const startIndex = (page - 1) * ITEMS_PER_PAGE;
    return filteredPairs.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  }, [filteredPairs, page]);

  const handlePageChange = (event, value) => {
    setPage(value);
  };

  return (
    <AppShell>
      <Head>
        <title>Top Gainers | SushiSwap Analytics</title>
      </Head>
      <Container>
        <GainersList pairs={paginatedPairs} />
        {filteredPairs.length > ITEMS_PER_PAGE && (
          <Pagination
            count={Math.ceil(filteredPairs.length / ITEMS_PER_PAGE)}
            page={page}
            onChange={handlePageChange}
            color="primary"
            style={{ marginTop: "1rem", display: "flex", justifyContent: "center" }}
          />
        )}
      </Container>
    </AppShell>
  );
}

export async function getStaticProps() {
  const client = getApollo();
  await getGainers(client);
  return {
    props: {
      initialApolloState: client.cache.extract(),
    },
    revalidate: 1,
  };
}

export default GainersPage;
