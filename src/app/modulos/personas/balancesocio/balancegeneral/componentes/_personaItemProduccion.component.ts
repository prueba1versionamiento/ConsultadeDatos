import { AfterViewInit, Component, OnInit, ViewChild } from "@angular/core";
import { Router } from "@angular/router";
import { AppService } from "@cima/libreria/servicios/cima-lib-app.service";
import { Consulta } from "@cima/libreria/servicios/cima-lib-dto.component";
import { BaseComponent } from "@cima/libreria/util/componentes/base.component";
import { LovCatalogoProductosComponent } from "@cima/modulos/personas/lov/catalogoproductos/componentes/lov.catalogoProductos.component";

@Component({
    selector: 'app-persona-items-produccion',
    template: `
        <app-lov-catalogo-productos (eventoCliente)="fijarLovCatalogoMateriaPrima($event)"></app-lov-catalogo-productos>
    `,
    imports: [LovCatalogoProductosComponent]
})
export class PersonaItemsProduccionComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild(LovCatalogoProductosComponent, { static: false })
    private lovCatalogoProductos: LovCatalogoProductosComponent;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TperItemsProduccion', 'TPERITEMSPRODUCCION', false);
    }

    ngOnInit() {
        this.componentehijo = this;
        super.init();
    }

    ngAfterViewInit() {
    }

    crearNuevo() {
        super.crearNuevo();
        this.registro.pk.ccompania = this.appService.dtoServicios.mradicacion.ccompania;
        this.registro.pk.cpersona = this.mfiltros.pk_cpersona;
        this.registro.pk.producto = this.mcampos.pk_producto;
        this.registro.pk.ctipoitem = this.mcampos.pk_ctipoitem;
        this.registro.pk.cnegocio = this.mcampos.pk_cnegocio;
        this.registro.mesventa = this.eliminarDiadeLaFecha(this.fechaToInteger(new Date()));
    }

    actualizar() {
        super.actualizar();
    }

    public selectRegistro(registro: any) {
        super.selectRegistro(registro);
    }

    eliminar() {
        super.eliminar();
    }

    cancelar() {
        super.cancelar();
    }

    // Inicia CONSULTA *********************
    consultar() {
        // No existe para el padre
        //Se coonsulta para los hijos

    }

    public crearDtoConsulta(): Consulta {
        this.fijarFiltrosConsulta();
        const consulta = super.crearConsulta(this.entityBean, 'Y', '', this.mfiltros, this.mfiltrosesp);
        consulta.addSubquery('TperCatalogoProductos', 'nombre', 'nombreMateriaPrima', 'i.pk.producto=t.pk.itemmateriaprima and i.pk.ctipoitem=t.pk.ctipoitemmateriaprima and i.pk.cpersona=t.pk.cpersona');
        consulta.addSubquery('TperCatalogoProductos', 'unidad', 'unidad', 'i.pk.producto=t.pk.producto and i.pk.ctipoitem=t.pk.ctipoitem and i.pk.cpersona=t.pk.cpersona');
        consulta.cantidad = 1000;
        this.addConsulta(consulta);
        return consulta;
    }

    public fijarFiltrosConsulta() {
        this.mfiltros.pk_ccompania = this.appService.dtoServicios.mradicacion.ccompania;
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
        if (resp.cod !== 'OK') {
            return;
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

    public postCommit(resp: any, dtoext = null) {
        super.postCommitEntityBean(resp, dtoext);
    }
    // Fin MANTENIMIENTO *********************

    /**Retorno de lov de catalogos del producto */
    fijarLovCatalogoMateriaPrima(reg: any) {
        if (reg.registro !== undefined) {
            if (this.validarDuplicados(reg)) {
                setTimeout(() => {
                    super.mostrarMensajeError('EL PRODUCTO ' + reg.registro.nombre + ' YA ESTA INGRESADO PREVIAMENTE, ACTUALICE SU MONTO');
                }, 200);

                return;
            }
            this.crearNuevo();

            this.registro.pk.itemmateriaprima = reg.registro.pk.producto;
            this.registro.pk.ctipoitemmateriaprima = reg.registro.pk.ctipoitem;
            this.registro.mdatos.nombreMateriaPrima = reg.registro.nombre;
            this.actualizar();

        }
    }

    agregarNuevaProduccion() {
        super.limpiarMensajes();
        this.lovCatalogoProductos.mfiltros.pk_cpersona = this.mfiltros.pk_cpersona;
        this.lovCatalogoProductos.mfiltros.pk_ctipoitem = 'M';
        this.lovCatalogoProductos.consultar();
        this.lovCatalogoProductos.showDialog();
    }

    eliminarDiadeLaFecha(date: number | null): number | null {
        if (date === null) {
            return null;
        }

        // Convert the number to a string
        const dateString = date.toString();

        // Extract the month and day parts
        const yearMonthString = dateString.slice(0, 6);

        return parseInt(yearMonthString, 10);
    }

    validarDuplicados(reg: any): boolean {
        super.limpiarMensajes();
        const { producto, ctipoitem } = reg.registro.pk;

        return this.lregistros.some((item: any) => {
            const pk = item?.pk || {};
            return pk.producto === this.mcampos.pk_producto &&
                pk.ctipoitem === this.mcampos.pk_ctipoitem &&
                pk.itemmateriaprima === producto &&
                pk.ctipoitemmateriaprima === ctipoitem &&
                !this.estaVacio(pk.itemmateriaprima) &&
                !this.estaVacio(pk.ctipoitemmateriaprima);
        });
    }
}
