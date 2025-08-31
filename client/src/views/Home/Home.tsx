import {Col, Container, Flex, Row} from '@acrool/react-grid';
import {toast} from '@acrool/react-toaster';
import React, {useEffect} from 'react';
import {decode} from '@msgpack/msgpack';

/**
 * Login
 */
interface ILoginForm {
    userId: string
}

/**
 * Message
 */
interface IMessageForm {
    message: string
    eventType: 'notification' | 'custom'
    selectedUserId: string
}

const Home = () => {

    useEffect(() => {
        const fetchData = async () => {
            try {
                const response = await fetch('http://localhost:8081/api/startGameWithMsgPack', {method:'post'});

                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }

                const arrayBuffer = await response.arrayBuffer();
                const uint8Array = new Uint8Array(arrayBuffer);
                const decodedData = decode(uint8Array);

                console.log('Decoded MessagePack data:', decodedData);
                toast({
                    title: 'Data received',
                    content: `Received: ${JSON.stringify(decodedData)}`,
                    type: 'success'
                });

            } catch (error) {
                console.error('Error fetching MessagePack data:', error);
            }
        };

        fetchData();
    }, []);

    return (
        <Container fluid>
            <Row>

            </Row>
        </Container>
    );
};

export default Home;
