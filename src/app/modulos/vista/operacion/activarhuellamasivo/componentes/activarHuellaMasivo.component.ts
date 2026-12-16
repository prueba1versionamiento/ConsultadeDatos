import { HuellaPersonaDto } from '@cima/modulos/biometria/huella/util/validadorhuella/componentes/huellaPersona.dto';
import { ConfirmationService } from 'primeng/api';
import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { JasperComponent } from '../../../../../util/componentes/jasper/componentes/jasper.component';
import { EnrolaHuellaComponent } from '@cima/modulos/biometria/huella/util/enrolahuella/componentes/enrolaHuella.component';
import { environment } from 'src/environments/environment';
import { LovPersonasComponent } from '@cima/modulos/personas/lov/personas/componentes/lov.personas.component';
import { NgForm } from '@angular/forms';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';
import { EnrolaHuellaModule } from '@cima/modulos/biometria/huella/util/enrolahuella/enrolaHuella.module';

@Component({
    selector: 'app-activar-huella-masivo',
    templateUrl: 'activarHuellaMasivo.html',
    standalone: true,
    imports: [SharedModule, LovPersonasComponent, JasperModule, EnrolaHuellaModule]
})
export class ActivarHuellaMasivoComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(LovPersonasComponent, { static: true })
    private lovPersonas: LovPersonasComponent;

    @ViewChild(EnrolaHuellaComponent, { static: true })
    private enrolaHuella: EnrolaHuellaComponent;

    @ViewChild('actdatos', { static: false })
    public actdatos: JasperComponent;

    lfirmantes: any[] = [];

    constructor(router: Router, appService: AppService, private confirmationService: ConfirmationService) {
        super(router, appService, 'TvisOperacion', 'LVISACTIVACION', false, false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);

        this.enrolaHuella.onHuellaValidadaListener.subscribe(event => {
            if (event.exito) {
                this.enrolaHuella.activarHuellaAntesGrabar(this.componentehijo);
            }
        });
    }

    ngAfterViewInit() {
    }

    // Inicia CONSULTA *********************
    consultar() {
        this.crearDtoConsulta();
        super.consultar();
    }
    public crearDtoConsulta(): Consulta {
        this.fijarFiltrosConsulta();
        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.nombre', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
        consulta.addSubquery('TgenMoneda', 'nombre', 'moneda', 'i.pk = t.cmoneda');
        consulta.addSubquery('TgenProducto', 'nombre', 'producto', 'i.pk.cmodulo = t.cmodulo and i.pk.cproducto = t.cproducto');
        consulta.addSubquery('TgenTipoProducto', 'nombre', 'tipoproducto', 'i.pk.cmodulo = t.cmodulo and i.pk.cproducto = t.cproducto and i.pk.ctipoproducto = t.ctipoproducto');
        consulta.addSubquery('TgenSucursal', 'nombre', 'nsucursal', 'i.pk.csucursal = t.csucursal');
        this.addConsulta(consulta);
        return consulta;
    }

    private fijarFiltrosConsulta() {
        this.mfiltros.cproducto = 1;
        this.mfiltrosesp.ctipoproducto = `in(1,2,3)`;
        this.mfiltrosigual.cestatus = 'ACT';
    }

    validaFiltrosConsulta(): boolean {
        if (this.estaVacio(this.mcampos.cpersona)) {
            this.mostrarMensajeError("SELECCIONE UNA PERSONA ANTES DE CONSULTAR");
            return false;
        }
        return true;
    }

    /** Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
    }

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
        this.lmantenimiento = []; // Encerar Mantenimiento
        this.crearDtoMantenimiento();
        // para adicionar otros entity bean super.addMantenimientoPorAlias("alias",mantenimiento);  pude ser de otros componentes
        super.grabar();
    }

    public crearDtoMantenimiento() {
        const mantenimiento = super.getMantenimiento(1);
        super.addMantenimientoPorAlias(this.alias, mantenimiento);
    }

    public postCommit(resp: any) {
        super.postCommitEntityBean(resp);
    }

    /**Muestra lov de personas a la vista. */
    mostrarLovPersonas(): void {
        this.lovPersonas.mfiltros.tipodepersona = 'N';
        this.lovPersonas.showDialog();
    }

    /**Retorno de lov de personas. */
    fijarLovPersonasSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.mcampos.cpersona = reg.registro.cpersona;
            this.mcampos.npersona = reg.registro.nombre;
            this.mcampos.tipopersona = reg.registro.tp;
            this.mcampos.identificacion = reg.registro.identificacion;

            this.mfiltrosigual.cpersona = reg.registro.cpersona;
            this.consultar();
            this.lfirmantes = [];
        }
    }

    public consultarFirmantes(reg: any) {
        const rqConsulta: any = new Object();
        rqConsulta.CODIGOCONSULTA = 'CONDICIONES-GIRO-VISTA';
        rqConsulta.coperacion = reg.pk;

        this.appService.dtoServicios.ejecutarConsultaRest(rqConsulta, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API, loading: true })
            .subscribe(
                resp => {
                    this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.
                    if (resp.cod !== 'OK') {
                        return;
                    }
                    this.lfirmantes = this.manejarListaFirmantes(resp.LFIRMANTES);

                    this.enrolaHuella.lpersonas = [];
                    this.lfirmantes.forEach((item, index) => {
                        let huelladto = new HuellaPersonaDto();
                        huelladto.cpersona = item.cpersona;
                        huelladto.identificacion = item.identificacion;
                        huelladto.nombre = item.nombre;
                        huelladto.crelacionfirma = item.relacion;
                        huelladto.titulo = `Firmante: ${index + 1}`;
                        this.enrolaHuella.lpersonas.push(huelladto);
                    });
                },
                error => {
                    this.appService.dtoServicios.manejoError(this.tabid, error);
                });
    }

    private manejarListaFirmantes(lfirm: any[]): any[] {
        const arregloUnido: any[] = [...this.lfirmantes, ...lfirm];
        const idsUnicos = new Set<number>();
        this.lfirmantes = arregloUnido.filter(obj => {
            if (!idsUnicos.has(obj.cpersona)) {
                idsUnicos.add(obj.cpersona);
                return true;
            }
            return false;
        });
        return this.lfirmantes;
    }

    seleccionaManejaLibreta(reg: any) {
        if (this.estaVacio(reg.manejalibreta) || reg.manejalibreta == true) {
            this.confirmationService.confirm({
                message: 'Está seguro que desea desahilitar la libreta? \n !Esta acción no podrá reversarse!',
                header: 'Confirmación',
                acceptLabel: 'Sí',
                rejectLabel: 'No',
                acceptIcon: 'pi pi-check',
                rejectIcon: 'pi pi-times',
                accept: () => {
                    reg.manejalibreta = false;
                },
                reject: () => {
                    reg.manejalibreta = true;
                }
            });
        }
    }

    seleccionaManejaHuella(reg: any) {
        if (this.estaVacio(reg.manejahuella) || reg.manejahuella == false) {
            this.confirmationService.confirm({
                message: 'Está seguro que desea habilitar la huella?',
                header: 'Confirmación',
                acceptLabel: 'Sí',
                rejectLabel: 'No',
                acceptIcon: 'pi pi-check',
                rejectIcon: 'pi pi-times',
                accept: () => {
                    reg.manejahuella = true;
                    this.consultarFirmantes(reg);
                },
                reject: () => {
                    reg.manejahuella = false;
                }
            });
        }
    }

    habilitarHuella() {
        this.enrolaHuella.enrolarHuellaDigital();
    }

    descargarReporteActDatos(): void {

        if (this.mcampos.tipopersona == 'N') {
            this.actdatos.nombreReporteJasper = '3/actualiza_datos_persona_natural.jasper';
            this.actdatos.nombreArchivo = 'ACTUALIZACION_DATOS_NATURAL_' + this.mcampos.cpersona;
        } else {
            this.actdatos.nombreReporteJasper = '3/actualiza_datos_persona_juridica.jasper';
            this.actdatos.nombreArchivo = 'ACTUALIZACION_DATOS_JURIDICA_' + this.mcampos.cpersona;
        }

        // Agregar parametros
        this.actdatos.parametros.csucursal = this.appService.dtoServicios.mradicacion.csucursal;
        this.actdatos.parametros.cagencia = this.appService.dtoServicios.mradicacion.cagencia;
        this.actdatos.parametros.identificacion = this.mcampos.identificacion;
        this.actdatos.parametros.coperacion = this.rqMantenimiento.coperacion;
        this.actdatos.parametros.tran = this.tran;
        this.actdatos.parametros.cpersona = this.mcampos.cpersona;

        this.actdatos.generaReporteCore();
    }
}
