import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';

import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovOperVistaComponent } from '@cima/modulos/vista/lov/oper/componentes/lov.operVista.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { ImprimirComponent } from '@cima/util/componentes/imprimircaja/componentes/imprimir.component';
import { environment } from 'src/environments/environment';
import { ConfigService } from '@cima/util/servicios/urlsdinamicas/config.service';
import { ConsultaGenericaService } from '@cima/util/servicios/consultagenerica/consultaGenerica.service';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';


@Component({
    selector: 'app-movimientos-offline-vista',
    templateUrl: 'movimientosOfflineVista.html',
    standalone: true,
    imports: [SharedModule, LovOperVistaComponent, JasperModule, ImprimirComponent]
})
export class MovimientosOfflineVistaComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild('repmov', { static: false })
    public jasper: JasperComponent;

    @ViewChild(ImprimirComponent, { static: false })
    private imprimir: ImprimirComponent;

    @ViewChild(LovOperVistaComponent, { static: false })
    lovOperacion: LovOperVistaComponent;

    public items: any[];

    //Fechas para controlar el rango de fechas del calendario
    fechaMaxima: Date | null = null;
    defaultDate: Date = new Date();

    /* objeto para controlar los elemento de la consulta de offline*/
    private rqOffline: any = { 'mdatos': {}, cantidad: 0, pagina: 0 };

    constructor(router: Router, appService: AppService, private readonly consultaGenericaService: ConsultaGenericaService, private readonly configService: ConfigService) {
        super(router, appService, 'ABSTRACT', 'MOVIMIENTO', false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init();
        this.consultarFechaOffline('TVISMOVIMIENTO');
    }

    ngAfterViewInit() {
    }

    // Inicia CONSULTA *********************
    consultar() {
        if (!this.validaFiltrosConsulta()) {
            return;
        }

        //this.rqConsulta.CODIGOCONSULTA = 'MOVIMIENTOVISTA';
        this.rqOffline.coperacion = this.mcampos.coperacionvista;
        this.rqOffline.finicio = super.fechaToInteger(this.mcampos.finicio);
        this.rqOffline.ffin = super.fechaToInteger(this.mcampos.ffin);
        this.rqOffline.cantidad = 50;

        this.consultaGenericaService.consultaOffile(this.componentehijo, { baseurl: this.configService.getUrl('zima_offline_api') + '/vista/movimientos' });

    }

    public consultarAnterior() {
        if (!this.validaFiltrosConsulta()) {
            return;
        }

        this.consultaGenericaService.consultaOfflineAnterior(this.componentehijo, { baseurl: this.configService.getUrl('zima_offline_api') + '/vista/movimientos' });
    }

    public consultarSiguiente() {
        if (!this.validaFiltrosConsulta()) {
            return;
        }

        this.consultaGenericaService.consultaOfflineSiguiente(this.componentehijo, { baseurl: this.configService.getUrl('zima_offline_api') + '/vista/movimientos' });
    }

    validaFiltrosConsulta(): boolean {
        const esValido = false;
        if (this.estaVacio(this.mcampos?.coperacionvista)) {
            super.mostrarMensajeError('NÚMERO DE OPERACIÓN REQUERIDA');
            return esValido;
        }
        if (this.estaVacio(this.mcampos?.finicio)) {
            super.mostrarMensajeError('FECHA INICIO REQUERIDA');
            return esValido;
        }

        if (this.estaVacio(this.mcampos?.ffin)) {
            super.mostrarMensajeError('FECHA HASTA REQUERIDA');
            return esValido;
        }

        if (this.estaVacio(this.fechaMaxima)) {
            super.mostrarMensajeError('DEBE PRIMERO EJECUTAR UN PROCESO ETL PARA PORDER VER LOS MOVIMIENTOS OFFLINE DE LA TABLA TVISMOVIMIENTO');
            return esValido;
        }

        return !esValido;
    }


    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        if (resp.cod !== 'OK') {
            return;
        }

        this.lregistros = resp?.MOVIMIENTO;
        this.generarItems(this.lregistros);
        this.mostrarMensajeSuccess("OK");
    }

    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
    }

    /**
     * La consulta se ejecuta en lov de operaciones vista.
     */
    public manejarDatosLovOperacionVista(resp: any) {
        if (resp.cod !== 'OK') {
            return;
        }
        this.mcampos.coperacionvista = resp.OPERACION.coperacionvista;
        this.mcampos.nombre = resp.OPERACION.n_persona;
        this.mcampos.cpersona = resp.OPERACION.cpersona;
        this.mcampos.identificacion = resp.OPERACION.identificacion;
        this.mcampos.cmoneda = resp.OPERACION.cmoneda;
        this.mcampos.ntipoprod = resp.OPERACION.ntipoprod;
        //se agrega condicion para ver si es apto la ejecucion de la consulta automatica con la fecha
        if (!this.estaVacio(this.mcampos?.finicio)) {
            this.consultar();
        }
    }

    /**Muestra lov de operaciones */
    mostrarLovOperacionVista(): void {
        this.lovOperacion.showDialogPersona();
    }


    /**Retorno de lov de operaciones. */
    fijarLovOperacionVistaSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.mcampos.cmoneda = reg.registro.cmoneda;
            this.mcampos.coperacionvista = reg.registro.coperacion;
            this.mcampos.nmoneda = reg.registro.moneda;
            this.mcampos.ntipoprod = reg.registro.producto + ' - ' + reg.registro.tipoproducto;
            //se agrega condicion para ver si es apto la ejecucion de la consulta automatica con la fecha
            if (!this.estaVacio(this.mcampos?.finicio)) {
                this.consultar();
            }
        }
    }

    public generarItems(lreg) {
        for (const reg of lreg) {
            // comprobante
            let mostrarcomprobante = this.muestraReporte(reg);
            let etiquetacomprobante = 'Comprobante';
            if (reg.t === 66 || reg.t === 69) {
                etiquetacomprobante = 'Comprobante devolución';
            }

            let items = [
                { label: 'Comprobante', icon: 'f-pdf', metodo: 'descargarReporte', mostrar: mostrarcomprobante },
            ];

            reg.itemsmenu = items;
        }
    }

    public descargarReporte(reg): void {
        this.jasper.nombreArchivo = 'REPORTE-NOTA-DEBITO-INDIVIDUAL';

        this.jasper.nombreReporteJasper = '5/notacreditodebito_indv.jasper';
        this.jasper.parametros.secmensaje = null;
        if (reg.t === 49 || reg.t === 83 || reg.t === 1002 || reg.t === 1003) {
            this.jasper.nombreReporteJasper = '5/transf_interna_indv.jasper';
        } else if (reg.t === 51 || reg.t === 54 || reg.t === 56 || reg.t === 57 || reg.t === 58 || reg.t === 50) {
            this.jasper.nombreReporteJasper = '5/notacreditodebito_indv.jasper';
        } else if (reg.t === 66) {
            this.jasper.nombreReporteJasper = '5/movdevolucioncheques.jasper';
            this.jasper.nombreArchivo = 'REPORTE-CHEQUES';
            this.jasper.parametros.valor = reg.d.toFixed(2).toString();
        }

        if (this.jasper.nombreReporteJasper === '5/notacreditodebito_indv.jasper') {
            this.jasper.parametros.secmensaje = (reg.t === 225) ? reg.secmsg : null;
        } else {
            delete this.jasper.parametros.secmensaje;
        }

        this.jasper.parametros.nreporte = reg.n_t;
        this.jasper.parametros.mensaje = reg.msg;
        this.jasper.parametros.debito = reg.d > 0 ? 1 : 0;
        this.jasper.generaReporteCore();
    }

    public imprimirReciboCaja(reg): void {
        const metadataMantenimiento: any = new Object();
        metadataMantenimiento.cmodulo = 5;
        metadataMantenimiento.ctransaccion = 40;
        metadataMantenimiento.coperacion = reg.cope;
        metadataMantenimiento.msgimpresion = reg.msg;

        this.appService.dtoServicios.ejecutarRestMantenimiento(metadataMantenimiento, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API })
            .subscribe({
                next: resp => {
                    this.appService.dtoServicios.llenarMensaje(null, resp, { muestraexito: true });
                    this.imprimir.ejecutar(resp, true);
                },
                error: error => {
                    this.appService.dtoServicios.manejoError(null, error);
                }
            });
    }

    muestraReporte(reg) {
        if (reg.t === 51 || reg.t === 54 || reg.t === 56 || reg.t === 57 || reg.t === 58 || reg.t === 49 || reg.t === 83 || reg.t === 50 || reg.t === 66 || reg.t === 69 || reg.t === 1002 || reg.t === 1003 || reg.t === 225 || reg.t === 226 || reg.t === 227 || reg.t === 228 || reg.t === 229 || reg.t === 232 || reg.t === 751 || reg.t === 752) {
            return true;
        } else {
            return false;
        }
    }

    consultarFechaOffline(codigoconsulta: string) {
        this.ejecutaConsulta(this.configService.getUrl('zima_offline_api') + `/migracion/obtener/tabla/${codigoconsulta}`, null, true);
    }

    ejecutaConsulta(url: string, params: any, loading: boolean) {
        this.consultaGenericaService.ejecutarConsultaGenericaGet(url, params, loading).subscribe({
            next: (resp: any) => {
                if (resp.cod != 'OK') {
                    return;
                }

                this.postQueryGenerico(resp);
            },
            error: (error: any) => {
                this.appService.dtoServicios.manejoError(this.tabid, error);
            }
        });
    }

    public postQueryGenerico(resp: any) {
        if (resp?.FOFFLINE) {
            this.consultaGenericaService.inicializaFechasDesdeHasta(this.componentehijo, resp.FOFFLINE);
        }
    }



}
