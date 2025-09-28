import { AppShell, LosersList } from "app/components";
import { getApollo, getLosers, losersQuery, useInterval } from "app/core";

import { Container, Pagination } from "@material-ui/core"; // اضافه کردن Pagination
import Head from "next/head";
import React, { useState, useMemo } from "react";
import { useQuery } from "@apollo/client";

const ITEMS_PER_PAGE = 10; // تعداد آیتم‌ها در هر صفحه

function LosersPage() {
  const { data } = useQuery(losersQuery);
  const [page, setPage] = useState(1);

  useInterval(() => {
    getLosers();
  }, 60000);

  // فیلتر کردن pairs منفی
  const filteredPairs = useMemo(() => {
    if (!data?.pairs) return [];
    return data.pairs.filter((pair) => {
      const negativeFees = Math.sign(pair.feesUSDLost - pair.feesUSDLostYesterday) < 0;
      const negativeReserve = Math.sign(pair.reserveUSDLost) < 0;
      return negativeReserve && negativeFees;
    });
  }, [data]);

  // محاسبه داده‌های صفحه جاری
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
        <title>Top Losers | SushiSwap Analytics</title>
      </Head>
      <Container>
        <LosersList pairs={paginatedPairs} />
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
  await getLosers(client);
  return {
    props: {
      initialApolloState: client.cache.extract(),
    },
    revalidate: 1,
  };
}

export default LosersPage;
