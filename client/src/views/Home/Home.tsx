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

        const fetchBase64Data = async () => {
            try {
                const response = await fetch('http://localhost:8081/api/startGameWithBase64', {method:'post'});

                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }

                const result = await response.json();
                const base64Data = result.data;

                const decodedString = atob(base64Data);
                const decodedData = JSON.parse(decodedString);

                console.log('Decoded Base64 data:', decodedData);


            } catch (error) {
                console.error('Error fetching Base64 data:', error);
            }
        };

        fetchData();
        fetchBase64Data();
    }, []);

    return (
        <Container fluid>
            <Row>

            </Row>
        </Container>
    );
};

export default Home;
