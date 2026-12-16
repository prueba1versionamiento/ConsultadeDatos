import { Component, OnInit, AfterViewInit, ViewChild, ElementRef, Output, EventEmitter } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { find } from 'highcharts';
import { SelectItem } from 'primeng/api';
import { CatalogoNivel, Mdatos } from '../../../interfaces/catalogo-nivel.interface';
import { EstadosFinancierosI, ListaEstadoFinancieroI, TotalEstadosFinancieroI } from '../../../interfaces/estado-financiero.interface';
import { SharedModule } from '@cima/util/shared/shared.module';
import { LovCatalogosDetalleComponent } from '@cima/modulos/generales/lov/catalogosdetalle/componentes/lov.catalogosDetalle.component';
import { DividerModule } from 'primeng/divider';

@Component({
  selector: 'app-persona-juridica-estado-financiero',
  templateUrl: '_personaEstadoFinanciero.html',
  standalone: true,
  imports: [SharedModule, LovCatalogosDetalleComponent, DividerModule]
})
export class PersonaEstadoFinancieroComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild(LovCatalogosDetalleComponent, { static: false })
  lovCatalogosActivos: LovCatalogosDetalleComponent;

  minDate: Date = new Date(2015, 1, 1);
  maxDate: Date = new Date();
  aniobalance: Date;

  esJuridicio: Boolean = false;
  lmes: SelectItem[] = [{ label: '...', value: null }];
  lmestodas: SelectItem[] = [{ label: '...', value: null }];

  lcatNivelActivo: CatalogoNivel[] = [];
  lcatNivelPasivo: CatalogoNivel[] = [];
  lcatNivelHijos: CatalogoNivel[] = []

  /**
   *Refact de la consulta al seleccionar la persona
   */
  ccatologoPatrimonio: string = '307';
  ccatalogoActivo: number = 220;
  ccatalogoPasivo: number = 221;


  totalesEstadoFinanciero: TotalEstadosFinancieroI = {
    activo: {
      total: 0,
      lista: []
    },
    pasivo: {
      total: 0,
      lista: []
    },
    patrimonio: {
      total: 0,
      lista: []
    }
  };

  @Output()
  eventoTotalesEstadoResultado: EventEmitter<TotalEstadosFinancieroI> = new EventEmitter();

  totalgeneral: number = 0;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TperJuridicaEstFinancieros', 'ESTADOSFINANCIEROS', false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init();

    if (this.tran == 2 || this.tran == 10 || this.tran == 11 || this.tran == 1011) {
      this.esJuridicio = true;
    }
    this.mcampos.mescdetalle = '';
    this.mcampos.aniobalance = new Date();
    this.mcampos.aniobalance = this.maxDate;
    this.mcampos.mescdetalle = this.conversionMesString(this.maxDate.getMonth());
  }

  ngAfterViewInit() {

  }

  // utilidades
  /**
   *  conversion de numero(1-9) a string
   * */
  conversionMesAnterior(mes: number): string {
    const numeroMesAnterior: number = mes - 1;
    return numeroMesAnterior.toString().length == 1 ? '0' + numeroMesAnterior.toString() : numeroMesAnterior.toString();
  }

  conversionMesString(mes: number): string {
    return mes.toString().length == 1 ? '0' + mes.toString() : mes.toString();
  }

  /**
   * CRUD
   */
  /**
   * PARA CREAR HIJOS DE CUENTAS PADRES
   * @param nombreHijo
   * @param cuentaId
   */
  crearNuevoHijo(nombreHijo: string, cuentaId: number) {
    super.crearNuevo();
    this.registro.mdatos.mostrarTable = false;
    this.registro.mdatos.cuentaPadre = nombreHijo;
    this.registro.financieroccatalogo = cuentaId;
    this.registro.monto = 0;
  }

  crearNuevo() {
    super.crearNuevo();
    this.registro.pk.ccompania = this.appService.dtoServicios.mradicacion.ccompania;
    if (this.esJuridicio) {
      this.registro.pk.mesccatalogo = 4;
      this.registro.pk.periodo = this.mcampos.aniobalance.getFullYear();
      this.registro.pk.mescdetalle = this.mcampos.mescdetalle;
      this.registro.pk.cpersona = this.mfiltros.pk_cpersona
    }
    this.registro.tipofinancieroccatalogo = 300;
    this.registro.tipofinancierocdetalle = '1';
  }

  actualizar() {
    super.actualizar();
    if (this.esJuridicio) {
      this.registro.pk.mesccatalogo = 4;
      this.registro.pk.periodo = this.mcampos.aniobalance.getFullYear();
      this.registro.pk.mescdetalle = this.mcampos.mescdetalle;
      this.registro.pk.cpersona = this.mfiltros.pk_cpersona
      // this.registro.pk.mescdetalle = this.conversionMesString(this.mcampos.mescdetalle);
    }
  }

  eliminar() {
    super.eliminar();
    this.validarBalance();
    this.agregarRefactHijosPadres();
  }

  cancelar() {
    super.cancelar();
  }

  public selectRegistro(registro: any) {
    super.selectRegistro(registro);
  }

  // Inicia CONSULTA *********************
  consultar() {
    // this.fijarFiltrosConsulta();
    // this.crearDtoConsulta();
    // super.consultar();
  }

  public crearDtoConsultaBalance(): Consulta {
    this.encerarConsulta();
    this.mfiltros.pk_periodo = this.mcampos.aniobalance.getFullYear();
    this.mfiltros.pk_mescdetalle = this.mcampos.mescdetalle;

    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk.secuencia', this.mfiltros, {});
    consulta.cantidad = 100;
    consulta.addSubquery('TgenCatalogoDetalle', 'nombre', 'cuenta', 'i.pk.ccatalogo=t.financieroccatalogo and i.pk.cdetalle=t.financierocdetalle');
    consulta.addSubquery('TgenCatalogo', 'nombre', 'cuentaPadre', 'i.pk=t.financieroccatalogo');
    consulta.addSubquery('TgenCatalogo', 'pk', 'cuentaPadreId', 'i.pk=t.financieroccatalogo');
    this.addConsultaPorAlias(this.alias, consulta);
    return consulta;
  }

  public validaFiltrosConsulta() {
    return super.validaFiltrosConsulta();
  }

  public crearDtoConsulta() {
    // this.fijarFiltrosConsulta();
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk.secuencia', this.mfiltros, this.mfiltrosesp);
    consulta.cantidad = 1000;
    consulta.addSubquery('TgenCatalogoDetalle', 'nombre', 'cuenta', 'i.pk.ccatalogo=t.financieroccatalogo and i.pk.cdetalle=t.financierocdetalle');
    consulta.addSubquery('TgenCatalogo', 'nombre', 'cuentaPadre', 'i.pk=t.financieroccatalogo');
    consulta.addSubquery('TgenCatalogo', 'pk', 'cuentaPadreId', 'i.pk=t.financieroccatalogo');
    return consulta;
  }

  public fijarFiltrosConsulta() {
    this.mfiltros.pk_ccompania = this.appService.dtoServicios.mradicacion.ccompania;
    this.mfiltros.pk_periodo = this.maxDate.getFullYear();
    this.mfiltros.pk_mesccatalogo = 4;
    this.mfiltros.tipofinancieroccatalogo = 300;
    this.mfiltros.tipofinancierocdetalle = '1';
    this.mcampos.mescdetalle = this.conversionMesString(this.mesactual);
    this.mfiltrosesp = {
      "t.pk.mescdetalle in": `('${this.conversionMesString(this.mesactual)}')`
    }
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);
    if (resp.cod !== 'OK') {
      return;
    }
    this.refactCatalogos(resp);
  }

  refactCatalogos(resp) {
    if ('ACTIVOS' in resp) {
      this.lcatNivelActivo = resp.ACTIVOS.filter(cuenta => cuenta.ccatalogopadre === this.ccatalogoActivo.toString());
      this.lcatNivelHijos = resp.ACTIVOS.filter(catalogo =>
        catalogo.ccatalogopadre !== this.ccatalogoActivo.toString()
      );
      this.lcatNivelActivo = this.lcatNivelActivo.map((activo) => {
        // codigo de hijos porque son codigo principal
        if (activo.mdatos.tienehijo === 1) {
          let lhijosCodigo: CatalogoNivel[] = this.lcatNivelHijos.filter(cuentahija => cuentahija.ccatalogopadre === activo.pk);
          let refactLhijos: number[] = lhijosCodigo.map(refact => { return Number(refact.pk) });
          return { ...activo, lhijo: refactLhijos };
        } else {
          return { ...activo, lhijo: [] };
        }
      });
    }
    if ('PASIVOS' in resp) {
      this.lcatNivelPasivo = resp.PASIVOS;
      let lpasivoHijo = resp.PASIVOS.filter(catalogo =>
        catalogo.ccatalogopadre !== this.ccatalogoPasivo.toString()
      );
      this.lcatNivelHijos.concat(lpasivoHijo);
      this.lcatNivelPasivo = this.lcatNivelPasivo.map((activo) => {
        // codigo de hijos porque son codigo principal
        if (activo.mdatos.tienehijo === 1) {
          let lhijosCodigo: CatalogoNivel[] = this.lcatNivelHijos.filter(cuentahija => cuentahija.ccatalogopadre === activo.pk);
          let refactLhijos: number[] = lhijosCodigo.map(refact => { return Number(refact.pk) });
          return { ...activo, lhijo: refactLhijos };
        } else {
          return { ...activo, lhijo: [] };
        }
      });
    }
    this.validarBalanceWithoutMessage();
    this.agregarRefactHijosPadres();
  }

  public agregarRefactHijosPadres(cuentasHijas?: CatalogoNivel[]) {
    const registrosBean: EstadosFinancierosI[] = this.lregistros as EstadosFinancierosI[];
    if (registrosBean.length == 0) {
      for (const cuenta of this.lcatNivelHijos) {
        this.crearNuevoHijo(cuenta.nombre, Number(cuenta.pk));
        this.lregistros.push(this.registro);
      }
    }
    if (cuentasHijas) {
      for (const cuenta of cuentasHijas) {
        this.crearNuevoHijo(cuenta.nombre, Number(cuenta.pk));
        this.lregistros.push(this.registro);
      }
    }
  }

  public postQueryCatalogos(resp) {
    if (resp.cod !== 'OK') {
      return;
    }
    this.refactCatalogos(resp);
    this.mcampos.mescdetalle = this.conversionMesString(this.mesactual);
    this.lmestodas = this.lmes;
    this.lmes = this.lmes.filter(mes => Number(mes.value) <= this.mesactual);
  }
  // Fin CONSULTA *********************

  /****************************************************************************** */
  /***
   *  METODOS DE COMPONENTE
   */

  validarBalance() {
    super.limpiarMensajes();
    let esvalido = false;

    this.totalActivoConHijo();
    this.totalPasivoConHijo();
    this.totalPatrimonioConHijo();

    let totalPasivoconPatrimonio = this.totalesEstadoFinanciero.pasivo.total + this.totalesEstadoFinanciero.patrimonio.total;
    let condicionValida: boolean = this.totalesEstadoFinanciero.activo.total > totalPasivoconPatrimonio;

    if (this.totalesEstadoFinanciero.activo.total == 0 && totalPasivoconPatrimonio == 0) {
      return true;
    }

    if (this.converNumbert(this.totalesEstadoFinanciero.activo.total) != this.converNumbert(totalPasivoconPatrimonio)) {
      this.mostrarMensajeWarn("TOTAL DE ACTIVOS Y TOTAL PASIVO + TOTAL PATRIMONIO DIFIEREN, CORRIJA Y GRABE LA INFORMACIÓN".toUpperCase());
      return esvalido;
    }
    if (this.converNumbert(this.totalesEstadoFinanciero.activo.total) == this.converNumbert(totalPasivoconPatrimonio)) {
      return true;
    }

    if (this.totalesEstadoFinanciero.activo.total == 0) {
      this.mostrarMensajeError("debe ingresar valores en las cuentas de activos.[BALANCE]".toUpperCase());
      return esvalido;
    }

    if (totalPasivoconPatrimonio == 0) {
      this.mostrarMensajeError("debe ingresar valores en las cuenta pasivo y patrimonio.[BALANCE]".toUpperCase());
      return esvalido;
    }

    if (this.converNumbert(totalPasivoconPatrimonio) > this.converNumbert(this.totalesEstadoFinanciero.activo.total)) {
      this.mostrarMensajeError("TOTAL DE PASIVOS Y PATRIMONIO NO PUEDE SER MAYOR A LOS DE ACTIVOS.[BALANCE]");
      return esvalido;
    }

    if (condicionValida) {
      esvalido = true;
    }
    return esvalido;

  }

  converNumbert(valor) {
    return Number.parseFloat(valor).toFixed(2);
  }

  validarBalanceWithoutMessage() {
    super.limpiarMensajes();
    this.totalActivoConHijo();
    this.totalPasivoConHijo();
    this.totalPatrimonioConHijo();
    this.calcularTotalGeneral();
  }


  borrarRegistrosPivote() {
    this.lregistros = this.lregistros.filter(v => v.mdatos.hasOwnProperty('cuenta'));
  }

  totalActivoConHijo() {
    let sumaTotal: number = 0;
    this.totalesEstadoFinanciero.activo.lista = [];
    this.totalesEstadoFinanciero.activo.total = 0;
    for (const activo of this.lcatNivelActivo) {
      let sumaporActivo: number = 0;
      let lovActivo: EstadosFinancierosI[] = [];
      if (activo.lhijo.length > 0) {
        // codigo de padre y codigo de hijo
        lovActivo = this.refactListaBalanceConHijo(activo.lhijo, activo.pk);

        // para ingresar hijo que a la vez tiene hijos sin registro en la tabla padre
        if (lovActivo.length === 0) {
          let cuentaHija = this.lcatNivelHijos.filter(cuentaHija => cuentaHija.ccatalogopadre === activo.pk)
          this.agregarRefactHijosPadres(cuentaHija);
        }
      } else {
        lovActivo = this.refactListaBalanceActivos(activo.pk);
      }
      lovActivo.forEach((activo) => {
        sumaporActivo += activo.monto;
      });
      let ob: ListaEstadoFinancieroI = {
        id: Number(activo.pk),
        key: activo.nombre.toLowerCase(),
        value: sumaporActivo
      }
      sumaTotal += sumaporActivo;
      this.totalesEstadoFinanciero.activo.lista.push(ob);
    }
    const findInv: number = this.totalesEstadoFinanciero.activo.lista.findIndex(activo => activo.id === 302);
    const findActivoCorriente: number = this.totalesEstadoFinanciero.activo.lista.findIndex(activo => activo.id === 301);
    // const findOtrosActivosCP:EstadosFinancierosI = this.lregistros.find(cuenta => cuenta.financieroccatalogo === 302 && cuenta.financierocdetalle === '5');
    if (findInv !== -1 && findActivoCorriente !== -1) {
      this.totalesEstadoFinanciero.activo.lista[findActivoCorriente].value += this.totalesEstadoFinanciero.activo.lista[findInv].value;
    }
    this.totalesEstadoFinanciero.activo.total = sumaTotal;
  }

  totalPasivoConHijo() {
    let sumaTotal: number = 0;
    this.totalesEstadoFinanciero.pasivo.lista = [];
    this.totalesEstadoFinanciero.pasivo.total = 0;
    for (const pasivo of this.lcatNivelPasivo) {
      let sumaporPasivo: number = 0;
      let lov: EstadosFinancierosI[] = [];
      if (pasivo.lhijo.length > 0) {
        lov = this.refactListaBalanceConHijo(pasivo.lhijo, pasivo.pk);
      } else {
        lov = this.refactListaBalanceActivos(pasivo.pk);
      }
      lov.forEach((cuenta) => {
        sumaporPasivo += cuenta.monto;
      });
      let ob: ListaEstadoFinancieroI = {
        id: Number(pasivo.pk),
        key: pasivo.nombre.toLowerCase(),
        value: sumaporPasivo
      }
      sumaTotal += sumaporPasivo;
      this.totalesEstadoFinanciero.pasivo.lista.push(ob);
    }
    this.totalesEstadoFinanciero.pasivo.total = sumaTotal;
  }

  totalPatrimonioConHijo() {
    let sumaTotal: number = 0;
    this.totalesEstadoFinanciero.patrimonio.total = 0;
    let lov: EstadosFinancierosI[] = this.refactListaBalanceActivos(this.ccatologoPatrimonio);
    lov.forEach((cuenta) => {
      sumaTotal += cuenta.monto;
    });
    this.totalesEstadoFinanciero.patrimonio.total = sumaTotal;
  }

  encerarTotalesBalance() {
    this.totalesEstadoFinanciero.activo.lista = [];
    this.totalesEstadoFinanciero.activo.total = 0;
    this.totalesEstadoFinanciero.pasivo.lista = [];
    this.totalesEstadoFinanciero.pasivo.total = 0;
    this.totalesEstadoFinanciero.patrimonio.total = 0;
    this.totalesEstadoFinanciero.patrimonio.lista = [];
  }

  public buscarPorAnioyMes() {
    if (this.tran == 2) {
      return;
    }
    this.encerarTotalesBalance();
    const consulta: Consulta = this.crearDtoConsultaBalance();
    super.consultar();
  }

  /***
   * LOV CATALOG DETALLE
   */

  /**Retorno de lov de catalogos del balance */
  public fijarLovCatalogosBalance(reg: any): void {
    //   {
    //     "registro": {
    //         "idreg": 44672531,
    //         "actualizar": false,
    //         "mdatos": {
    //             "ncatalogopadre": "INVENTARIO"
    //         },
    //         "esnuevo": false,
    //         "rclasep": null,
    //         "rcampop": null,
    //         "rcampoh": null,
    //         "pk": {
    //             "ccatalogo": 9418,
    //             "cdetalle": "1"
    //         },
    //         "optlock": 0,
    //         "nombre": "MERCADERIA",
    //         "clegal": null,
    //         "activo": true
    //     }
    // }

    if (reg.registro == undefined) {
      super.mostrarMensajeError(`debe elegir un estado financiero`.toUpperCase());
      return;
    }
    if (this.validarDuplicados(reg)) {
      setTimeout(() => {
        super.mostrarMensajeError(`${reg.registro.nombre} YA ESTA INGRESADO PREVIAMENTE ACTUALICE EL MONTO`);
      }, 200);
      return;
    }

    let findCatPadre: number = this.lcatNivelHijos.findIndex((v) => v.pk === reg.registro.pk.ccatalogo.toString());

    // let findCatalogoPasivoNivel = this.lcatNivelPasivo.findIndex((v) => v.pk == reg.registro.pk.ccatalogo.toString());
    this.crearNuevo();
    this.registro.financieroccatalogo = reg.registro.pk.ccatalogo;
    this.registro.financierocdetalle = reg.registro.pk.cdetalle;
    this.registro.monto = 0;
    this.registro.observacion = null;
    this.registro.descripcion = null;
    this.registro.mdatos.cuenta = reg.registro.nombre;

    if (findCatPadre !== -1) {
      this.registro.mdatos.cuentaPadre = this.lcatNivelHijos[findCatPadre].nombre;
    }
    this.actualizar();
  }

  public validarDuplicados(reg: any): boolean {
    super.limpiarMensajes();
    const pkRegistro = reg.registro.pk;
    let existe: boolean = false;

    const registroMapper: EstadosFinancierosI[] = this.lregistros as EstadosFinancierosI[];
    const catalogoEncontrado = registroMapper.findIndex(
      (valor) => valor.financierocdetalle === pkRegistro.cdetalle && valor.financieroccatalogo === pkRegistro.ccatalogo
    );
    if (catalogoEncontrado !== -1) {
      existe = true
    }
    return existe;
  }

  public refactListaBalanceActivos(codigoCatalogoFind: string): EstadosFinancierosI[] {
    let listaActivos: EstadosFinancierosI[] = [];
    const registroMapper: EstadosFinancierosI[] = this.lregistros as EstadosFinancierosI[];

    let find = registroMapper.filter((estadoFinanciero) => estadoFinanciero.financieroccatalogo === Number(codigoCatalogoFind));
    listaActivos = listaActivos.concat(find);

    return listaActivos;
  }
  /**
   *
   * @param codigoCatalogo
   * @param codigoPadre
   * @returns
   */
  public refactListaBalanceConHijo(listaHijo: number[], codigoPadre: string): EstadosFinancierosI[] {
    let lista: EstadosFinancierosI[] = [];
    const registroMapper: EstadosFinancierosI[] = this.lregistros as EstadosFinancierosI[];
    // estadoFinanciero.financieroccatalogo === Number(codigoPadre)
    for (const cfinanciero of listaHijo) {
      let find = registroMapper.filter((estadoFinanciero) => estadoFinanciero.financieroccatalogo === cfinanciero);
      lista = lista.concat(find);
    }
    let findCuentaPadre = registroMapper.filter((estadoFinanciero) => estadoFinanciero.financieroccatalogo === Number(codigoPadre));
    if (findCuentaPadre.length > 0) {
      lista = lista.concat(findCuentaPadre);
    }
    return lista;
  }

  public mostrarLovCatalogoDetalle(ccatalogo: string) {
    super.limpiarMensajes();
    this.lovCatalogosActivos.mdesabilitaFiltros['pk_ccatalogo'] = true;
    this.lovCatalogosActivos.mfiltros.pk_ccatalogo = new Number(ccatalogo);
    this.lovCatalogosActivos.consultar();
    this.lovCatalogosActivos.showDialog();
  }

  calcularTotalTabla(tipoCuenta: string, ccatalogo: string): number {
    let valor: number = 0;
    switch (tipoCuenta) {
      case 'ACT':
        if (this.totalesEstadoFinanciero.activo.lista.length > 0) {
          valor = this.totalesEstadoFinanciero.activo.lista.find(v => v.id === Number(ccatalogo)).value;
        }

        break;

      case 'PAS':
        if (this.totalesEstadoFinanciero.pasivo.lista.length > 0) {
          valor = this.totalesEstadoFinanciero.pasivo.lista.find(v => v.id === Number(ccatalogo)).value;
        }
        break;
    }
    return valor;
  }

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
    if (this.validarBalance()) {

      this.lmantenimiento = []; // Encerar Mantenimiento
      this.crearDtoMantenimiento();
      // para adiciongar otros entity bean super.addMantenimientoPorAlias("alias",mantenimiento);  pude ser de otros componentes
      super.grabar();
    }
  }

  public crearDtoMantenimiento() {
    const mantenimiento = super.getMantenimiento(1);
    super.addMantenimientoPorAlias(this.alias, mantenimiento);
  }

  public postCommit(resp: any, dtoext = null) {
    super.postCommitEntityBean(resp, dtoext);
    if (resp.cod === 'OK') {
      this.eventoTotalesEstadoResultado.emit(this.totalesEstadoFinanciero);
    }
    // this.agregarRefactHijosPadres();
  }
  // Fin Mantenimiento *****************************

  calcularTotalGeneral() {
    try {
      this.totalgeneral = this.totalesEstadoFinanciero.patrimonio.total + this.totalesEstadoFinanciero.pasivo.total;
    } catch (error) {
      console.error('Error al calcular el total general:', error);
      this.totalgeneral = 0; // Otra acción que desees realizar en caso de error
    }
  }

  validarMesesBalance(valueAnio: any) {
    var anioNumber: number = valueAnio.getFullYear();
    if (anioNumber == this.anioactual) {
      this.mcampos.mescdetalle = this.conversionMesString(this.mesactual);
      this.lmes = this.lmes.filter(mes => Number(mes.value) <= this.mesactual);
    } else {
      this.mcampos.mescdetalle = '01';
      this.lmes = this.lmestodas;
    }
  }
}
