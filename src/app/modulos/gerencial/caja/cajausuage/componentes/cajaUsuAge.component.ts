import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovTransaccionesComponent } from '@cima/modulos/generales/lov/transacciones/componentes/lov.transacciones.component';
import { environment } from 'src/environments/environment';

@Component({
    selector: 'app-caja-usu-age',
    templateUrl: 'cajaUsuAge.html',
    standalone: false
})
export class CajaUsuAgeComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(LovTransaccionesComponent, { static: false })
    private lovtransacciones: LovTransaccionesComponent;

    chartOptions: any;

    dataTrxAgencia: any = null;

    optionsAgenciaUsuario: any = null;

    ltrxporusuarios: any = null;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'ABSTRACT', 'CAJA', false, false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
        this.mfiltrosigual.fini = this.fechaactual;
        this.mfiltrosigual.ffin = this.fechaactual;

        this.mostrarCharToolTips();
        this.inicializaOpciones();
    }

    ngAfterViewInit() {
    }

    crearNuevo() {
    }

    actualizar() {
    }

    eliminar() {
    }

    cancelar() {
        super.cancelar();
    }

    public selectRegistro(evento: any) {
        super.selectRegistro(evento.data);
        this.consultaPorUsuarios(this.registro.cs, this.registro.ca);
    }

    consultar() {
        this.limpiamsgprevios = true;
        if (!this.validaFiltrosConsulta()) {
            return;
        }
        const rqConsulta: any = new Object();
        rqConsulta.CODIGOCONSULTA = 'INDICADORES_CAJA';
        rqConsulta.ccodigo = 'TRXAGENCIASPORTRX';
        rqConsulta.indcmodulo = this.mfiltrosigual.cmodulo;
        rqConsulta.indctransaccion = this.mfiltrosigual.ctransaccion;
        rqConsulta.indfini = this.fechaToInteger(this.mfiltrosigual.fini);
        rqConsulta.indffin = this.fechaToInteger(this.mfiltrosigual.ffin);

        this.mostrarDialogoGenerico = true;

        this.lregistros = null;
        this.ltrxporusuarios = null;
        this.appService.dtoServicios.ejecutarConsultaRest(rqConsulta, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API, loading: true }).subscribe(
            resp => {
                this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.
                if (resp.cod !== 'OK') {
                    return;
                }
                this.lregistros = resp.LRESPUESTA;
                const labels = [];
                const data = [];
                if (!this.estaVacio(resp.LRESPUESTA)) {
                    for (const i in resp.LRESPUESTA) {
                        if (resp.LRESPUESTA.hasOwnProperty(i)) {
                            const item = resp.LRESPUESTA[i];
                            labels.push(item.ns);
                            data.push(item.monto);
                        }
                    }
                }
                this.dataTrxAgencia = {
                    labels: labels,
                    datasets: [
                        {
                            label: 'Transacciones',
                            backgroundColor: this.appService.obtenerColor(0),
                            borderColor: '#1E88E5',
                            data: data
                        }
                    ]
                }
            },
            error => {
                this.appService.dtoServicios.manejoError(this.tabid, error);
            });
    }

    consultaPorUsuarios(csucursal, cagencia) {
        const rqConsulta: any = new Object();
        rqConsulta.CODIGOCONSULTA = 'INDICADORES_CAJA';
        rqConsulta.ccodigo = 'TRXUSUARIOSPORAGEPORTRX';
        rqConsulta.indcsucursal = csucursal;
        rqConsulta.indcagencia = cagencia;
        rqConsulta.indcmodulo = this.mfiltrosigual.cmodulo;
        rqConsulta.indctransaccion = this.mfiltrosigual.ctransaccion;
        rqConsulta.indfini = this.fechaToInteger(this.mfiltrosigual.fini);
        rqConsulta.indffin = this.fechaToInteger(this.mfiltrosigual.ffin);

        this.mostrarDialogoGenerico = true;

        this.ltrxporusuarios = null;
        this.appService.dtoServicios.ejecutarConsultaRest(rqConsulta, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API, loading: true }).subscribe(
            resp => {
                this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.
                if (resp.cod !== 'OK') {
                    return;
                }
                this.ltrxporusuarios = resp.LRESPUESTA;
            },
            error => {
                this.appService.dtoServicios.manejoError(this.tabid, error);
            });
    }

    private fijarFiltrosConsulta() {
    }

    validaFiltrosConsulta(): boolean {
        return super.validaFiltrosConsulta();
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
    }

    inicializaOpciones() {
        this.optionsAgenciaUsuario = {};
        this.optionsAgenciaUsuario = Object.assign({}, this.opcBasicasChar);
        this.optionsAgenciaUsuario.scales = {
            xAxes: [{
                ticks: {
                    autoSkip: false,
                    maxRotation: 90,
                    minRotation: 90
                }
            }]
        }
    }

    mostrarLovTransacciones(): void {
        this.lovtransacciones.showDialog();
    }

    /**Retorno de lov de transacciones. */
    fijarLovTransaccionesSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.mcampos.ntransaccion = reg.registro.nombre;
            this.mfiltrosigual.cmodulo = reg.registro.pk.cmodulo;
            this.mfiltrosigual.ctransaccion = reg.registro.pk.ctransaccion;
        }
    }

    chartPointClick(event: any) {
        this.mfiltrosigual.fcontable = event.point.fcontable;
    }
}
