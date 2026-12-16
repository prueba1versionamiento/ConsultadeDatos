import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { AlertService } from '@cima/libreria/servicios/cima-lib-alert.service';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { ImpresionService } from '../../../servicios/impresion.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { Router } from '@angular/router';
import { environment } from 'src/environments/environment';
import { SharedModule } from '@cima/util/shared/shared.module';



@Component({
    selector: 'app-imprimir',
    templateUrl: './imprimir.component.html',
    standalone: true,
    imports: [SharedModule]
})
export class ImprimirComponent extends BaseComponent implements OnInit {

    @Output() eventimprimir = new EventEmitter();

    public imprimircabecera = false;

    public estadoimprimircabecera = true;

    public paginasSlip: any = null;

    public textoRecibo: string = null;

    public txt_recibosocio: string = null;

    public textoReciboPapeleta: string = null;

    public mostraraccionesimp = false;

    mensajesImprimir: any = [];

    public mostrarDialogoEspecie = false;

    public registroActual: any = {};

    public imprimirpapeleta = false;

    constructor(router: Router, appService: AppService, private alertService: AlertService, public impresionService: ImpresionService) {
        super(router, appService, 'TgenModulo', 'MODULO', false, false);
        this.componentehijo = this;
    }

    ngOnInit() {

    }

    ejecutar(resp, automatico = false, imprimirReciboCartola = false, imprimeReciboCajero = true) {
        this.mensajesImprimir = [];
        if (resp.cod === 'OK') {
            if (resp.txt_recibo && imprimeReciboCajero) {
                this.textoRecibo = resp.txt_recibo;
                let mensaje = { "texto": this.textoRecibo }
                this.mensajesImprimir.push(mensaje);
            }

            if (resp.txt_recibosocio) {
                this.txt_recibosocio = resp.txt_recibosocio;
                let mensaje = { "texto": this.txt_recibosocio }
                this.mensajesImprimir.push(mensaje);
            }
            if (resp.txt_recibo_libreta) {
                this.textoReciboPapeleta = resp.txt_recibo_libreta;
            }
            if (resp.paginas_slip) {
                this.paginasSlip = resp.paginas_slip;
            }
            if (automatico) {
                if (imprimirReciboCartola) {
                    if (this.paginasSlip != null && Array.isArray(this.paginasSlip) && this.paginasSlip.length > 0 && this.paginasSlip.length == 1) {
                        this.imprimirSlip(this.paginasSlip[0], true)
                    } else {
                        this.imprimirRecibo();
                    }
                } else {
                    this.imprimirRecibo();
                }
            }

            this.mostraraccionesimp = true;
        }
    }

    public imprimirLibreta() {
        const metadataMantenimiento: any = new Object();
        metadataMantenimiento['CODMODULOORIGEN'] = this.mod;
        metadataMantenimiento['CODTRANSACCIONORIGEN'] = this.tran;
        metadataMantenimiento['cmodulo'] = 5;
        metadataMantenimiento['ctransaccion'] = 9;
        metadataMantenimiento.numerofisico = this.registroActual.num;

        // para validacion de numero de especie
        metadataMantenimiento.csucursalespecie = this.registroActual.csucursalespecie;
        metadataMantenimiento.cagenciaespecie = this.registroActual.cagenciaespecie;
        metadataMantenimiento.ctipoespecie = this.registroActual.ctipoespecie;
        metadataMantenimiento.coperacionespecie = this.registroActual.coperacionespecie;
        metadataMantenimiento.numespecie = this.registroActual.numespecie;
        //

        this.appService.dtoServicios.ejecutarRestMantenimiento(metadataMantenimiento, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API }).subscribe(
            resp => {
                this.limpiarMensajes();
                this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: true }); // solo presenta errores.
                this.enproceso = false;
                this.grabo = true;

                if (resp.cod != 'OK') {
                    return;
                }

                this.mostrarDialogoEspecie = false;
                this.impresionService.imprimirTextoPlano(resp.textoimpresion, this.appService.dtoServicios.mradicacion.host_imp_slip);
                this.registroActual.cabimp = true;
            },
            error => {
                this.appService.dtoServicios.manejoError(this.tabid, error);
                this.grabo = false;
            }
        );
    }

    public imprimirLibretaCabeceraEspecie(reg) {
        if (this.imprimircabecera) {
            return this.reImprimirLibretaCabecera();
        }
        this.registroActual = reg;

        this.registroActual.csucursalespecie = this.appService.dtoServicios.mradicacion.csucursal;
        this.registroActual.cagenciaespecie = this.appService.dtoServicios.mradicacion.cagencia;
        this.registroActual.ctipoespecie = 'VISLIBAH';
        this.registroActual.coperacionespecie = this.registroActual.num;

        this.mostrarDialogoEspecie = true;
    }

    public reImprimirLibretaCabeceraEspecie(reg) {
        if (this.imprimircabecera) {
            return this.reImprimirLibretaCabecera();
        }
        this.registroActual = reg;
        this.imprimirLibreta();
    }

    public imprimirSlip(reg, imprimirReciboCartola = false) {
        if (imprimirReciboCartola)
            this.impresionService.envioImpresionCartolaRecibo(this.mensajesImprimir, reg.texto, this.appService.dtoServicios.mradicacion.host_imp_recibo, this.appService.dtoServicios.mradicacion.host_imp_slip);
        else
            this.impresionService.imprimirTextoPlano(reg.texto, this.appService.dtoServicios.mradicacion.host_imp_slip);
        reg.pagimp = true;
    }

    public imprimirRecibo() {
        console.log('MENSAJE A IMPRIMIR: ', this.mensajesImprimir);
        if (!this.estaVacio(this.mensajesImprimir)) {
            this.impresionService.imprimirTextoPlano(this.mensajesImprimir, this.appService.dtoServicios.mradicacion.host_imp_recibo, true, true);
        }
    }

    public imprimirReciboPapeleta() {
        console.log('MENSAJE A IMPRIMIR: ', this.textoReciboPapeleta);
        this.impresionService.imprimirTextoPlano(this.textoReciboPapeleta, this.appService.dtoServicios.mradicacion.host_imp_slip, true, true);
    }

    public reImprimirLibretaCabecera() {
        this.estadoimprimircabecera = false;
        this.eventimprimir.emit({ reg: true });
    }
}
