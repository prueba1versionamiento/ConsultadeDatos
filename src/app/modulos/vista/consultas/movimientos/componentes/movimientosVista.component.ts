import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';

import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovOperVistaComponent } from '@cima/modulos/vista/lov/oper/componentes/lov.operVista.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { ImprimirComponent } from '@cima/util/componentes/imprimircaja/componentes/imprimir.component';
import { environment } from 'src/environments/environment';
import { ConsultaGenericaService } from '@cima/util/servicios/consultagenerica/consultaGenerica.service';
import { ConfigService } from '@cima/util/servicios/urlsdinamicas/config.service';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';


@Component({
    selector: 'app-movimientos',
    templateUrl: 'movimientosVista.html',
    standalone: true,
    imports: [SharedModule, LovOperVistaComponent, JasperModule, ImprimirComponent]
})
export class MovimientosVistaComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild('repmov', { static: false })
    public jasper: JasperComponent;

    @ViewChild(ImprimirComponent, { static: false })
    private imprimir: ImprimirComponent;

    @ViewChild(LovOperVistaComponent, { static: false })
    lovOperacion: LovOperVistaComponent;

    public items: any[];

    //Fecha Offlinbew para la consulta de movimientos
    fechaOffline: Date | null = null;

    constructor(router: Router, appService: AppService, private readonly consultaGenericaService: ConsultaGenericaService, private readonly configService: ConfigService) {
        super(router, appService, 'ABSTRACT', 'MOVIMIENTO', false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init();
        const d = new Date();
        d.setMonth(d.getMonth() - 1);
        this.mcampos.camposfecha.finicio = d;
        //this.consultarFechaOffline('TVISMOVIMIENTO');
    }

    ngAfterViewInit() {
    }


    // Inicia CONSULTA *********************
    consultar() {
        if (this.mcampos.coperacionvista === undefined) {
            super.mostrarMensajeError('NÚMERO DE OPERACIÓN REQUERIDA');
            return;
        }
        if (this.mcampos.camposfecha.finicio === undefined) {
            super.mostrarMensajeError('FECHA INICIO DE CONSULTA DE MOVIMIENTOS REQUERIDA');
            return;
        }

        //Validacion de si existe una fechaOflline, para indicar un mensaje de que noi puede consultar movimientos anteriores a la fecha offline
        if (!this.estaVacio(this.fechaOffline)) {
            if (this.mcampos.camposfecha.finicio < this.fechaOffline) {
                super.mostrarMensajeInfo('NO PUEDE CONSULTAR MOVIMIENTOS ANTERIORES A LA FECHA DE CORTE  ' + this.fechaToString(this.fechaOffline) + ', POR FAVOR SELECCIONE LA TRANSACCION CONSULTA MOVIMIENTOS OFFLINE');
                return;
            }
        }

        this.rqConsulta.CODIGOCONSULTA = 'MOVIMIENTOVISTA';
        this.rqConsulta.coperacion = this.mcampos.coperacionvista;
        this.rqConsulta.finicio = super.fechaToInteger(this.mcampos.camposfecha.finicio);
        const consulta = super.crearConsulta(this.entityBean, 'Y', '', this.mfiltros, this.mfiltrosesp);
        consulta.setCantidad(50);
        this.addConsulta(consulta);
        super.consultar();
    }


    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        this.lregistros = resp.MOVIMIENTO;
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
        this.consultar();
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
            this.consultar();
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
        if (reg.t === 49 || reg.t === 83 || reg.t === 1002 || reg.t === 1003 || reg.t === 87 || ((reg.t === 766 || reg.t === 767 || reg.t === 768) && (reg.r === 1 || reg.r === 2))) {
            this.jasper.nombreReporteJasper = '5/transf_interna_indv.jasper';
        } else if (reg.t === 51 || reg.t === 54 || reg.t === 56 || reg.t === 57 || reg.t === 58 || reg.t === 50 || reg.t === 771 || ((reg.t === 766 || reg.t === 767 || reg.t === 768) && reg.r === 3)) {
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

        this.appService.dtoServicios.ejecutarRestMantenimiento(metadataMantenimiento, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API }).subscribe(
            resp => {
                this.appService.dtoServicios.llenarMensaje(null, resp, { muestraexito: true });
                this.imprimir.ejecutar(resp, true);
            },
            error => {
                this.appService.dtoServicios.manejoError(null, error);
            }
        );
    }

    muestraReporte(reg) {
        if (reg.t === 51 || reg.t === 54 || reg.t === 56 || reg.t === 57 || reg.t === 58 || reg.t === 49 || reg.t === 83 || reg.t === 50 || reg.t === 66 || reg.t === 69 || reg.t === 1002 || reg.t === 1003 || reg.t === 225 || reg.t === 226 || reg.t === 227 || reg.t === 228 || reg.t === 229 || reg.t === 232 || reg.t === 751 || reg.t === 752 || reg.t === 88 || reg.t === 87 || reg.t === 96
            || reg.t === 762 || reg.t === 763 || reg.t === 766 || reg.t === 767 || reg.t === 768 || reg.t === 771) {
            return true;
        } else {
            return false;
        }
    }

    consultarFechaOffline(codigoconsulta: string) {
        this.consultaGenericaService.ejecutaConsulta(this.componentehijo, this.configService.getUrl('zima_offline_api') + `/migracion/obtener/tabla/${codigoconsulta}`, null, false);
    }

    public postQueryGenerico(resp: any) {
        if (resp?.FOFFLINE) {
            this.consultaGenericaService.inicializaFechasDesde(this.componentehijo, resp.FOFFLINE);
        }
    }
}
