import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { environment } from 'src/environments/environment';
import { SharedModule } from '@cima/util/shared/shared.module';
import { ColorPickerModule } from 'primeng/colorpicker';

@Component({
    selector: 'app-perfiles',
    templateUrl: 'perfiles.html',
    standalone: true,
    imports: [SharedModule, ColorPickerModule],

})
export class PerfilesComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    public lcanales: SelectItem[] = [{ label: '...', value: null }];
    public esActualizacion: boolean = false;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TsegRol', 'ROL', false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);

        this.consultarCatalogos();
    }

    ngAfterViewInit() {
    }

    crearNuevo() {
        super.crearNuevo();
        this.esActualizacion = false;
        this.registro.pk.ccompania = this.appService.dtoServicios.mradicacion.ccompania;
        this.registro.optlock = 0;
        this.registro.ccanal = this.mfiltrosigual.ccanal;
    }

    actualizar() {
        this.registro.mdatos.nrol = this.registro.nombre;
        super.actualizar();
        this.esActualizacion = false;
    }

    eliminar() {
        super.eliminar();
    }

    cancelar() {
        super.cancelar();
    }

    public selectRegistro(registro: any) {
        this.esActualizacion = true;
        super.selectRegistro(registro);
    }
    public ejecutarCons(event) {
        this.consultar();
    }
    // Inicia CONSULTA *********************
    consultar() {
        this.crearDtoConsulta();
        super.consultar();
    }

    validaFiltrosConsulta(): boolean {
        return super.validaFiltrosConsulta();
    }

    public crearDtoConsulta(): Consulta {
        this.fijarFiltrosConsulta();
        const consulta = super.crearConsulta(this.entityBean, 'Y', 'nombre', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
        consulta.cantidad = 20;

        this.addConsulta(consulta);
        return consulta;
    }

    private fijarFiltrosConsulta() {
        this.mfiltros.pk_ccompania = this.appService.dtoServicios.mradicacion.ccompania;
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
        if (resp.cod === 'OK') {
            for (const i in this.lregistros) {
                if (this.lregistros.hasOwnProperty(i)) {
                    const reg = this.lregistros[i];
                    reg.mdatos.nrol = reg.nombre;
                }
            }
        }
    }
    // Fin CONSULTA *********************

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

    public consultarPerfiles(pLista: any, agregaRegistroVacio: boolean): any {
        while (pLista.length > 0) {
            pLista.pop();
        }
        const consulta = this.crearDtoConsulta();
        consulta.cantidad = 1000;
        const rq = this.getRequestConsulta('C');
        return this.appService.dtoServicios.ejecutarConsultaRest(rq, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API }).subscribe(
            resp => {
                if (resp.cod === 'OK') {
                    if (agregaRegistroVacio) {
                        pLista.push({ label: '...', value: null });
                    }
                    const lista = resp[this.alias];
                    for (const i in lista) {
                        if (lista.hasOwnProperty(i)) {
                            const reg = lista[i];
                            pLista.push({ label: reg.nombre, value: reg.pk.crol });
                        }
                    }
                } else {
                    this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.
                }
            }, error => {
                this.appService.dtoServicios.manejoError(this.tabid, error);
            }
        );
    }

    cambiarCanal(event: any): any {
        this.mfiltrosigual.ccanal = event.value;
        this.consultar();
    }

    consultarCatalogos(): any {
        this.encerarConsultaCatalogos();

        const consCanal = super.crearConsulta('TgenCanales', 'Y', 't.nombre', {}, {});
        consCanal.cantidad = 30;
        this.addConsultaCatalogos('CANALES', consCanal, this.lcanales, super.llenaListaCatalogo, 'pk');

        this.ejecutarConsultaCatalogos();
    }
}
