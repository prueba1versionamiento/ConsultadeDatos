import { Component, OnInit, AfterViewInit, ViewChild } from "@angular/core";
import { Router } from "@angular/router";
import { AppService } from "@cima/libreria/servicios/cima-lib-app.service";
import { BaseComponent } from "@cima/libreria/util/componentes/base.component";
import { SelectItem } from "primeng/api";
import { JasperComponent } from "@cima/util/componentes/jasper/componentes/jasper.component";
import { LovCargosComponent } from "../../lov/cargos/componentes/lov.cargos.component";
import { LovSorteosComponent } from "../../lov/sorteos/componentes/lov.sorteos.component";
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '../../../../util/componentes/jasper/jasper.module';

@Component({
    selector: "app-sorteosmetas",
    templateUrl: "sorteosmetas.html",
    standalone: true,
    imports: [SharedModule, JasperModule],
})
export class SorteoMetasComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild("jasper", { static: false })
    public jasper: JasperComponent;

    @ViewChild(LovCargosComponent, { static: true })
    public lovCargos: LovCargosComponent;

    @ViewChild(LovSorteosComponent, { static: true })
    public lovSorteos: LovSorteosComponent;

    public lcodsorteo: SelectItem[] = [{ label: "...", value: null }];
    public lcargo: SelectItem[] = [{ label: "...", value: null }];
    public larea: SelectItem[] = [{ label: "...", value: null }];

    public mensaje = "";

    public lsucursales: SelectItem[] = [{ label: '...', value: null }];
    public lagencias: SelectItem[] = [{ label: '...', value: null }];
    public lagenciastotal: any = [];
    //variables auxiliares para busqueda por cargos de sucursales
    public lcargosaux: any = [];
    public cargoselec: any;

    //variable auxiliar para tomar el parametro del maximo de numero de ventas
    public maxnumventassorteometa: any;

    constructor(router: Router, appService: AppService) {
        super(router, appService, "TvisSorteoMeta", "TVISSORTEOMETA", false, true);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init();
        this.consultarCatalogos();
        this.mcampos.csucursal = null;
        this.consultarparametros();
    }

    ngAfterViewInit() { }

    crearNuevo() {
        // primero crea un registro
        super.crearNuevo();
        this.registro.pk.ccompania = this.appService.dtoServicios.mradicacion.ccompania; // esta ligado al usuario
        this.registro.pk.csorteo = this.mcampos.csorteo;
    }

    actualizar() {
        this.registro.finicio = this.fechaToInteger(this.registro.mdatos.finicio);
        this.registro.ffin = this.fechaToInteger(this.registro.mdatos.ffin);
        this.registro.csucursal = this.mcampos.csucursal;
        this.registro.cagencia = this.mcampos.cagencia;
        if (this.mcampos.ccargo != undefined) {
            this.registro.mdatos.pkcargo = this.mcampos.ccargo;
            this.registro.ccargo = this.registro.mdatos.pkcargo.ccargo;
            this.registro.carea = this.registro.mdatos.pkcargo.carea;
        }
        super.actualizar();
    }


    eliminar() {
        super.eliminar();
    }

    // Inicia CONSULTA *********************
    consultar() {
        let camposOpcionales: boolean = false;
        this.rqConsulta.CODIGOCONSULTA = undefined;
        if (this.mcampos.csorteo == undefined || this.mcampos.csorteo == "") {
            this.mostrarMensajeError("SELECCIONE EL TIPO DE SORTEO");
            return;
        }
        let filtroconsulta = {
            "ts.pk.csorteo =": "t.pk.csorteo", "ts.pk.ccompania =": "t.pk.ccompania", "t.pk.csorteo =": this.mcampos.csorteo,
            "t.cagencia = ": this.mcampos.cagencia, "t.csucursal= ": this.mcampos.csucursal
        };



        if (this.mcampos.carea !== undefined && this.mcampos.carea !== null) {
            filtroconsulta["t.carea="] = this.mcampos.carea;
            camposOpcionales = true;
        }

        if (this.mcampos.ccargo !== undefined && this.mcampos.ccargo !== null) {
            filtroconsulta["t.ccargo="] = this.mcampos.ccargo;
            camposOpcionales = true;
        }

        if (!camposOpcionales) {
            this.cconsultaMetasSucursal();
            return;
        }
        let metasorteo = super.crearConsulta("TvisSorteo ts, TvisSorteoMeta", "Y", "t.pk.csecuencia", null, filtroconsulta);
        metasorteo.addSubquery("TgenCargo", "nombre", "ncargo", "i.pk.ccargo=t.ccargo and i.pk.carea= t.carea and i.pk.ccompania= t.pk.ccompania");
        metasorteo.addSubquery("TgenSucursal", "nombre", "nsucursal", "i.pk.csucursal = t.csucursal and i.pk.ccompania = t.pk.ccompania");
        metasorteo.cantidad = 50;
        this.addConsultaPorAlias(this.alias, metasorteo);
        super.consultar();
    }

    public selectRegistro(registro: any) {

        if (this.mcampos.ccargo != undefined) {
            this.registro.mdatos.pkcargo = this.mcampos.ccargo;
        } else if (registro.mdatos.pkcargo === undefined || registro.mdatos.pkcargo === null) {
            registro.mdatos.pkcargo = {
                ccargo: registro.ccargo !== null ? registro.ccargo : null,
                carea: registro.carea !== null ? registro.carea : null,
            }
        }
        this.registro.mdatos.pkcargo = registro.mdatos.pkcargo;
        super.selectRegistro(registro);
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        if (resp.cod == "OK") {
            if (resp.TVISSORTEOMETA != undefined) {
                resp.TVISSORTEOMETA.forEach((reg) => {
                    reg.mdatos["pkcargo"] = {
                        ccargo: reg.ccargo,
                        ccompania: reg.pk.ccompania,
                        carea: reg.carea,
                    };
                    reg.mdatos.finicio = this.integerToDate(reg.finicio);
                    reg.mdatos.ffin = this.integerToDate(reg.ffin);
                });
            }
            if ('LCARGOSSUC' in resp) {
                this.lcargo = [{ label: "...", value: null }];
                this.lcargosaux = resp.LCARGOSSUC;
                super.llenaListaCatalogo(this.lcargo, resp.LCARGOSSUC);

                this.larea = [{ label: "...", value: null }]
                this.larea = this.lcargosaux.map(item => { return { label: item.nombrearea, value: item.pk.carea } })
                    .filter((value, index, self) =>
                        index === self.findIndex((t) => (t.label === value.label && t.value === value.value))
                    );

            }
            if ('TGENPARAMETROS' in resp) {
                this.maxnumventassorteometa = resp.TGENPARAMETROS.texto;
            }
            if ("REGISTROSMETAS" in resp) {
                this.lregistros = resp.REGISTROSMETAS;
            }
        }
        super.postQueryEntityBean(resp);
    }

    /**Muestra lov de sorteos */
    mostrarLovSorteo(): void {
        this.lovSorteos.showDialog();
    }
    /**Retorno de lov de sorteos. */
    fijarLovSorteoSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.mcampos.csorteo = reg.registro.pk.csorteo;
            this.mcampos.nsorteo = reg.registro.nombre;
            this.consultar();
        }
    }
    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
        this.lmantenimiento = []; // Encerar Mantenimiento

        this.crearDtoMantenimiento();

        super.grabar({ multiplecommit: false });

    }

    public crearDtoMantenimiento() {
        const mantenimiento = super.getMantenimiento(1);
        super.addMantenimientoPorAlias(this.alias, mantenimiento);
    }

    public postCommit(resp: any) {
        super.postCommitEntityBean(resp);
        if (resp.cod === "OK") {
            this.mensaje = resp.mensaje;
        }
    }

    consultarCatalogos(): void {
        this.encerarConsultaCatalogos();

        const consSorteo = super.crearConsulta("TvisSorteo", "Y", "t.nombre", {}, {});
        consSorteo.cantidad = 50;
        this.addConsultaCatalogos("SORTEO", consSorteo, this.lcodsorteo, super.llenaListaCatalogo, "pk.csorteo");

        const consCargo = super.crearConsulta("TgenCargo", "Y", "t.nombre", {}, {});
        consCargo.cantidad = 1000;
        this.addConsultaCatalogos("CARGO", consCargo, this.lcargo, super.llenaListaCatalogo, "pk");

        /*const consArea = super.crearConsulta("TgenArea", "Y", "t.nombre", {}, {});
        consArea.cantidad = 1000;
        this.addConsultaCatalogos("AREA", consArea, this.larea, super.llenaListaCatalogo, "pk");*/

        const consultaSucursal = super.crearConsulta('TgenSucursal', 'Y', 't.nombre', {}, {});
        consultaSucursal.cantidad = 100;
        this.addConsultaCatalogos('SUCURSAL', consultaSucursal, this.lsucursales, super.llenaListaCatalogo, 'pk.csucursal');

        const consultaAgencia = super.crearConsulta('TgenAgencia', 'Y', 't.nombre', {}, {});
        consultaAgencia.cantidad = 500;
        this.addConsultaCatalogos('AGENCIA', consultaAgencia, this.lagenciastotal, this.llenarAgenciasTodas, null, this.componentehijo);

        this.ejecutarConsultaCatalogos();
    }
    mostrarLovCargos(): void {
        this.lovCargos.showDialog();
    }

    fijarLovCargosSelec(reg: any): void {
        if (reg.registro !== undefined || !this.estaVacio(reg.registro)) {
            this.mfiltrosigual.codigo = reg.registro.codigo;
            this.mfiltrosigual.carea = reg.registro.carea;
            this.mfiltrosigual.nombre = reg.registro.nombre;
            this.consultar();
        }
    }

    public llenarAgenciasTodas(pLista: any, pListaResp, campopk, agregaRegistroVacio = true, componente = null): any {
        componente.lagenciastotal = pListaResp;

        if (componente.lsucursales.length > 1) {
            componente.fijarListaAgencias(componente.mcampos.csucursal);
        }
    }


    //despues reutilizar para el mantenmimiento, ahora solo funciona para consulta
    cargarCargosPorAgenciaFijar(csucursal: any) {

        this.fijarListaAgencias(csucursal);

        this.rqConsulta.mdatos.csucursalope = Number(csucursal);
        this.rqConsulta.CODIGOCONSULTA = 'LISTARCARGOSAGENCIA';
        this.rqConsulta.grabarlog = '0';
        super.consultar();
    }

    cargarCargosPorAreaFijar(carea: any) {
        this.fijarListaCargos(carea);
    }

    fijarListaAgencias(csucursal: any) {
        this.lagencias = [];

        for (const i in this.lagenciastotal) {
            if (this.lagenciastotal.hasOwnProperty(i)) {
                const reg: any = this.lagenciastotal[i];
                if (reg !== undefined && reg.value !== null && reg.pk.csucursal === Number(csucursal)) {
                    this.lagencias.push({ label: reg.nombre, value: reg.pk.cagencia });
                }
            }
        }
        if (!this.estaVacio(this.mcampos.csucursal)) {
            this.mcampos.cagencia = this.lagencias[0].value;
            this.registro.csucursal = this.mcampos.csucursal;
            this.registro.cagencia = this.mcampos.cagencia;
        }
    }
    fijarListaCargos(carea: any) {
        this.mcampos.ccargo = undefined;
        let lcargoAuxFiltro = [{ label: "...", value: null }];

        lcargoAuxFiltro = this.lcargosaux.filter(item => item.pk.carea === carea) // Filtrar por el área deseada
            .map(item => ({ label: item.nombre, value: item.pk.ccargo })); // Obtener nombre y ccargo       

        this.lcargo = [{ label: "...", value: null }]
        this.lcargo = lcargoAuxFiltro.filter((value, index, self) =>
            index === self.findIndex((t) => (t.label === value.label && t.value === value.value))
        );

    }
    consultarparametros() {
        const mfiltroparametros = {};
        mfiltroparametros['pk.codigo'] = 'MAXNUMERO_SORTEOMETA';
        const consultaParamMontoMaximo = super.crearConsulta('TgenParametros', 'N', 't.pk', mfiltroparametros, null);
        this.addConsultaPorAlias('TGENPARAMETROS', consultaParamMontoMaximo);
        super.consultar();
    }

    cconsultaMetasSucursal() {
        if (this.mcampos.csucursal !== null && this.mcampos.csucursal !== undefined) {
            this.rqConsulta.mdatos.csucursalope = this.mcampos.csucursal;
        }
        if (this.mcampos.csorteo !== null && this.mcampos.csorteo !== undefined) {
            this.rqConsulta.mdatos.csorteo = this.mcampos.csorteo;
        } else {
            this.mostrarMensajeError("SELECCIONE EL TIPO DE SORTEO");
            return;
        }
        this.rqConsulta.CODIGOCONSULTA = 'METASSUCURSAL';
        this.rqConsulta.grabarlog = '0';
        super.consultar();
    }

}
