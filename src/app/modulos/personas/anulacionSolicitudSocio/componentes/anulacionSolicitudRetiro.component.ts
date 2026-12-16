import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from "@angular/router";
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { environment } from 'src/environments/environment';
import { NgForm } from '@angular/forms';
import { SelectItem } from 'primeng/api';
import { LovPersonasComponent } from '../../lov/personas/componentes/lov.personas.component';
import { LovAgenciasComponent } from '@cima/modulos/generales/lov/oficinas/componentes/lov.agencias.component';
import { PrimeNG } from 'primeng/config';
import { SharedModule } from '@cima/util/shared/shared.module';
import { ToggleButtonModule } from 'primeng/togglebutton';

@Component({
    selector: 'app-anulacion-retiro',
    templateUrl: 'anulacionSolicitudRetiro.html',
    standalone: true,
    imports: [SharedModule, ToggleButtonModule, LovPersonasComponent, LovAgenciasComponent]
})
export class AnulacionSolicitudRetiroComponent extends BaseComponent implements OnInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(LovPersonasComponent, { static: true })
    private lovPersonas: LovPersonasComponent;

    @ViewChild(LovAgenciasComponent, { static: true })
    public lovAgencias: LovAgenciasComponent;
    totalregistro: number = 0;
    totaldefectoreg: number = 15;
    totalpagination: number = 0;
    ltiporetiro: SelectItem[] = [];

    ccatalogotiporetiro: number = 9200;

    constructor(router: Router, appService: AppService, private primengConfig: PrimeNG) {
        super(router, appService, 'TperSolicitudRetiro', 'SOLICITUDRETIRO', true, true);
        this.componentehijo = this;
    }

    ngOnInit(): void {
        //Called after the constructor, initializing input properties, and the first call to ngOnChanges.
        //Add 'implements OnInit' to the class.
        super.init(this.formFiltros, this.route);
        this.primengConfig.ripple.set(true);
        this.consultarCatalogos();
    }

    consultar() {
        this.encerarConsulta();
        this.crearDtoConsulta();
        super.consultar();
    }

    actualizar(): void {
        super.actualizar();
    }

    private fijarFiltrosConsulta() {
        this.mfiltrosigual.ctiporetiroccatalogo = this.ccatalogotiporetiro;
        this.mfiltrosesp.cestatussolicitud = `in ('ING','ENV') `;
        const finicio = this.fechaToInteger(this.mcampos.finicio as Date);
        const ffin = this.fechaToInteger(this.mcampos.ffin as Date);
        this.mfiltrosesp.fsolicitud = `between ${finicio} and ${ffin}`;
        this.filtrosOpcionales();
    }

    private filtrosOpcionales() {
        if (this.mcampos.cpersona) {
            this.mfiltros.cpersona = this.mcampos.cpersona;
        }
        if (this.mcampos.cagencia) {
            this.mfiltros.cagencia = this.mcampos.cagencia;
        }
        if (this.mcampos.csucursal) {
            this.mfiltros.csucursal = this.mcampos.csucursal;
        }
        if (this.mcampos.tretiro) {
            this.mfiltros.ctiporetirocdetalle = this.mcampos.tretiro;
        }
    }

    public crearDtoConsulta(): Consulta {
        this.fijarFiltrosConsulta();
        let consulta!: Consulta;
        consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk.csolicitud', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
        consulta.addSubquery('TvisOperacion', 'pk', 'noperacion', 't.cpersona = i.cpersona and i.pk = t.operacion');
        consulta.addSubquery('TvisOperacion', 'cestatus', 'cestadocuenta', 't.cpersona = i.cpersona and t.operacion = i.pk');
        consulta.addSubquery('TperPersonaDetalle', 'nombre', 'nombre', 't.cpersona = i.pk.cpersona');
        consulta.addSubquery('TperPersonaDetalle', 'identificacion', 'peridentificacion', 't.cpersona = i.pk.cpersona');
        consulta.addSubquery('TgenSucursal', 'nombre', 'nagenciasolicitud', 't.csucursal = i.pk.csucursal');
        consulta.cantidad = this.totaldefectoreg;
        if (consulta.pagina == 0) {
            this.totalpagination = consulta.cantidad;
        }
        this.addConsulta(consulta);
        return consulta;
    }

    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
        this.limpiarMensajes();
        this.paginacionConsulta();
    }

    ejecutarPersonalizado(rq: any) {
        this.appService.dtoServicios.ejecutarConsultaRest(rq, { tabindex: this.tabindex, loading: true, baseurl: environment.ZIMA_CORE_API }).subscribe(resp => {
            this.enproceso = false;
            if (this.componentehijo.postQuery) {
                try {
                    this.componentehijo.postQuery(resp);
                }
                catch (e) {
                    console.log(e);
                }
            }
            this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { limpiamsg: this.limpiamsgprevios, muestraexito: false }); // solo presenta errores.
            this.respuestacore = resp;
            this.consulto = true;
        }, error => {
            this.appService.dtoServicios.manejoError(this.tabid, error);
            this.enproceso = false;
            this.consulto = false;
        });
    }

    queryLeft() {
        const rqConsulta = this.getRequestConsulta('A');
        const rq: Consulta = rqConsulta[this.alias];
        if (rq.pagina !== 0) {
            this.totalpagination -= this.totaldefectoreg;
        } else {
            this.totalpagination = this.totaldefectoreg;
        }
        this.ejecutarPersonalizado(rqConsulta);
    }
    queryRight() {
        const rqConsulta = this.getRequestConsulta('S');
        const rq: Consulta = rqConsulta[this.alias];
        if (rq.pagina !== 0) {
            this.totalpagination += this.totaldefectoreg;
        }
        this.ejecutarPersonalizado(rqConsulta);
    }

    paginacionConsulta() {
        const lsize: number = this.lregistros.length;
        if (lsize == 0) {
            this.totalregistro = lsize;
        } else if (lsize < this.totaldefectoreg) {
            let resultante: number = this.totaldefectoreg - lsize;
            this.totalregistro = this.totalpagination - resultante;
        } else {
            this.totalregistro = this.totalpagination;
        }
    }

    selectRegistro(registro: any) {
        super.selectRegistro(registro);
    }
    /**
     * Meotodo que permite la actualizacion del estado de solicitud
     * @param reg 
     * @param enviar 
     */
    cambiarEstadoRegistro(reg: any, enviar: boolean) {
        this.selectRegistro(reg);
        this.actualizar();
        this.registro.mdatos.isEnviar = enviar; // Actualiza isEnvia
        if (!this.registro.mdatos.isEnviar) {
            const lreg: any[] = this.lregistrosOriginales;
            for (let i = 0; i <= lreg.length; i++) {
                if (lreg[i].pk.csolicitud == this.registro.pk.csolicitud) {
                    this.registro.cestatussolicitud = lreg[i].cestatussolicitud;
                    this.registro.cusuarioanulacion = null;
                    this.registro.fanulacion = null;
                    break;
                }
            }
        } else if (this.registro.mdatos.isEnviar) {
            this.registro.cestatussolicitud = 'ANU';
            this.registro.cusuarioanulacion = this.appService.dtoServicios.mradicacion.cusuario;
            this.registro.fanulacion = this.fechaactualinteger;
        }
    }

    grabar() {
        this.lmantenimiento = []; // Encerar Mantenimiento
        this.contadorSolicitudEnviadas();
        this.crearDtoMantenimiento();
        setTimeout(() => {
            super.grabar();
        }, 2330);
    }

    public postCommit(resp: any) {
        super.postCommitEntityBean(resp);
        this.mostrarMensajeSuccess("TRANSACCIÓN FINALIZADA CORRECTAMENTE");
        this.consultar();
    }

    public crearDtoMantenimiento() {
        const mantenimiento = super.getMantenimiento(1);
        super.addMantenimientoPorAlias(this.alias, mantenimiento);
    }

    validaGrabar() {
        return super.validaGrabar();
    }

    contadorSolicitudEnviadas() {
        const lreg: any[] = this.lregistros;
        const lsolenviada = lreg.filter(reg => reg.mdatos.isEnviar);
        if (lsolenviada.length == 0) {
            this.mostrarMensajeError("NO SE HA SELECCIONADO REGISTROS A PROCESAR");
            return;
        } else {
            this.mostrarMensajeInfo(`SE ANULA ${lsolenviada.length} SOLICITUDES....`);
        }
    }

    /**Muestra lov de personas */
    mostrarLovPersonas(): void {
        this.lovPersonas.showDialog();
    }

    /**Retorno de lov de personas. */
    fijarLovPersonasSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.mcampos.identificacion = reg.registro.identificacion;
            this.mcampos.cpersona = reg.registro.cpersona;
            this.mcampos.npersona = reg.registro.nombre;
            // super.consultar();
        }
    }

    mostrarLovAgencias() {
        this.lovAgencias.showDialog();
    }

    fijarLovAgenciasSelected(reg: any) {
        this.mcampos.cagencia = reg.registro.pk.cagencia;
        this.mcampos.csucursal = reg.registro.pk.csucursal;
        this.mcampos.nsucursal = reg.registro.mdatos.nsucursal;
    }

    consultarCatalogos(): any {
        this.encerarConsultaCatalogos();
        const consultactiporetiro = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', { pk_ccatalogo: this.ccatalogotiporetiro }, {});
        this.addConsultaCatalogos('TIPORETIRO', consultactiporetiro, this.ltiporetiro, super.llenaListaCatalogo, 'pk.cdetalle');
        this.ejecutarConsultaCatalogos();
    }
}