import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovAgenciasComponent } from '@cima/modulos/generales/lov/oficinas/componentes/lov.agencias.component';
import { LovUsuariosComponent } from '@cima/modulos/seguridad/lov/usuarios/componentes/lov.usuarios.component';
import { environment } from 'src/environments/environment';

@Component({
    selector: 'app-caja-trx',
    templateUrl: 'cajaTrx.html',
    standalone: false
})
export class CajaTrxComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(LovAgenciasComponent, { static: false })
    private lovagencias: LovAgenciasComponent;

    @ViewChild(LovUsuariosComponent, { static: false })
    private lovUsuarios: LovUsuariosComponent;

    chartOptions: any;

    dataAgenciaUsuario: any = null;

    optionsAgenciaUsuario: any = null;

    lagenciausuario: any = null;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'ABSTRACT', 'CAJA', false, false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
        this.mostrarCharToolTips();
        this.inicializaOpciones();

        this.mfiltrosigual.csucursal = this.appService.dtoServicios.mradicacion.csucursal;
        this.mcampos.nsucursal = this.appService.dtoServicios.mradicacion.nsucursal;
        this.mfiltrosigual.cagencia = this.appService.dtoServicios.mradicacion.cagencia;
        this.mcampos.nagencia = this.appService.dtoServicios.mradicacion.nagencia;
        this.mfiltrosigual.fini = this.fechaactual;
        this.mfiltrosigual.ffin = this.fechaactual;
        this.consultaAgenciaUsuario();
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

    public selectRegistro(registro: any) {
        super.selectRegistro(registro);
    }

    // Inicia CONSULTA *********************
    consultar() {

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

    mostrarLovAgencia() {
        if (!this.lovagencias.consulto) {
            this.lovagencias.consultar();
        }
        this.lovagencias.showDialog();
    }

    /**Retorno de lov de personas. */
    fijarLovAgencias(reg: any): void {
        if (reg.registro !== undefined) {
            this.mfiltrosigual.csucursal = reg.registro.pk.csucursal;
            this.mfiltrosigual.cagencia = reg.registro.pk.cagencia;

            this.mcampos.nsucursal = reg.registro.mdatos.nsucursal;
            this.mcampos.nagencia = reg.registro.nombre;
        }
    }

    mostrarLovUsuarios(): void {
        this.lovUsuarios.mdesabilitaFiltros['csucursal'] = true;
        this.lovUsuarios.mfiltrosigual.csucursal = this.mfiltrosigual.csucursal;
        // this.lovUsuarios.mfiltrosigual.cagencia = this.mfiltrosigual.cagencia;
        this.lovUsuarios.consultar();
        this.lovUsuarios.showDialog();
    }

    fijarLovUsuariosSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.mfiltrosigual.cusuario = reg.registro.mdatos.cusuario;
            this.mcampos.npersona = reg.registro.mdatos.npersona;
            this.consultaAgenciaUsuario();
        }
    }

    consultaAgenciaUsuario() {
        this.limpiamsgprevios = true;
        if (!this.validaFiltrosConsulta()) {
            return;
        }
        const rqConsulta: any = new Object();
        rqConsulta.CODIGOCONSULTA = 'INDICADORES_CAJA';
        rqConsulta.ccodigo = 'TRXAGENCIAUSUARIO';
        rqConsulta.indcsucursal = this.mfiltrosigual.csucursal;
        rqConsulta.indcagencia = this.mfiltrosigual.cagencia;
        rqConsulta.indfini = this.fechaToInteger(this.mfiltrosigual.fini);
        rqConsulta.indffin = this.fechaToInteger(this.mfiltrosigual.ffin);
        rqConsulta.indcusuario = this.mfiltrosigual.cusuario;

        this.mostrarDialogoGenerico = true;

        this.lagenciausuario = null;
        this.appService.dtoServicios.ejecutarConsultaRest(rqConsulta, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API, loading: true }).subscribe(
            resp => {
                this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.
                if (resp.cod !== 'OK') {
                    return;
                }
                this.lagenciausuario = resp.LRESPUESTA;
                const labels = [];
                const data = [];
                if (!this.estaVacio(resp.LRESPUESTA)) {
                    for (const i in resp.LRESPUESTA) {
                        if (resp.LRESPUESTA.hasOwnProperty(i)) {
                            const item = resp.LRESPUESTA[i];
                            labels.push(item.ntran);
                            data.push(item.monto);
                        }
                    }
                }
                this.dataAgenciaUsuario = {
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

    chartPointClick(event: any) {
        this.mfiltrosigual.fcontable = event.point.fcontable;
    }
}
