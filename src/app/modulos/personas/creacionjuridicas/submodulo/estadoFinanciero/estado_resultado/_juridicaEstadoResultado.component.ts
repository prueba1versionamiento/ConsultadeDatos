import { Component, OnInit, AfterViewInit, ViewChild, ElementRef, Output, EventEmitter } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { CatalogoDetalle } from '../../../interfaces/catalogo-detalle.interface';
import { CatalogoNivel } from '../../../interfaces/catalogo-nivel.interface';
import { EstadosFinancierosI, ListaEstadoFinancieroI, TotalEstadosFinancieroI } from '../../../interfaces/estado-financiero.interface';
import { SharedModule } from '@cima/util/shared/shared.module';
import { DividerModule } from 'primeng/divider';
import { LovCatalogosDetalleComponent } from '@cima/modulos/generales/lov/catalogosdetalle/componentes/lov.catalogosDetalle.component';

@Component({
  selector: 'app-persona-juridica-estado-resultado',
  templateUrl: '_juridicaEstadoResultado.html',
  styles: [`ul{
    list-style: none;
  }`],
  standalone: true,
  imports: [SharedModule, LovCatalogosDetalleComponent, DividerModule]
})
export class JuridicaEstadoResultadoComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild(LovCatalogosDetalleComponent, { static: false })
  lovCatalogosActivos: LovCatalogosDetalleComponent;

  minDate: Date = new Date(2015, 1, 1);
  maxDate: Date = new Date();
  aniobalance: Date;

  esJuridicio: Boolean = false;

  lmes: SelectItem[] = [{ label: '...', value: null }];
  lmestodas: SelectItem[] = [{ label: '...', value: null }];

  lcatNivelEstadoResultado: CatalogoNivel[] = [];
  lovCatalogoDetalleofCatNivelPadre: CatalogoDetalle[] = [];

  lcatNivelIndicadoresPadre: CatalogoNivel[] = [];
  lcatNivelIndicadoresHijo: CatalogoNivel[] = [];

  //agregadas por estar de manera oculta
  comprascredito: number = 0;
  ultimocredito: number = 0;
  //Validacion de consultar una solo la vez los catalogos para refactorizar el estado resultado en cero
  esPostQuery: boolean = true;

  lcatNivelActivo: CatalogoNivel[] = [];
  lcatNivelPasivo: CatalogoNivel[] = [];

  /**
   *Refact de la consulta al seleccionar la persona
   */
  ccatologoPatrimonio: string = '307';
  totalEstadoResultado = {};

  codigo = {
    activo: {
      corriente: 301,
      nocorriente: 303,
      inventario: 302,
    },
    pasivo: {
      corriente: 305,
      nocorriente: 306
    },
    estadoresultado: {
      ventastotales: 316,
      costoventasproduccion: 315,
      margenbruto: 314,
      gastooperacion: 313,
      utilidadoperativa: 312,
      utilidadimpuestoempleado: 311,
      resultadoperiodo: 310
    },
    indicadores: {
      liquidez: {
        codigo: "317",
        hijo: {
          corriente: "321",
          acida: '322',
          capitaltrabajo: "323"
        }
      },
      actividad: {
        codigo: '318',
        hijo: {
          pmc: '324',
          pmp: '325',
          pmdmercad: '326',
          pmdmp: '327',
          pmdpt: '328'
        }
      },
      endeudamiento: {
        codigo: '319',
        hijo: {
          endeud: '329',
          apalancamiento: '330',
          deuda: '331',
          deudafutura: '332'
        }
      },
      rentabilidad: {
        codigo: '320',
        hijo: {
          margenbruto: '335',
          rentabinvers: '333',
          rentabvtas: '334'
        }
      }
    }
  }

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

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TperJuridicaEstFinancieros', 'ESTADORESULTADO', false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init();

    if (this.tran == 2 || this.tran == 10 || this.tran == 11 || this.tran == 1011) {
      this.esJuridicio = true;
    }
    this.mcampos.mescdetalle = '';
    this.mcampos.aniobalance = new Date();
    this.mcampos.totalEstadoResultado = this.totalEstadoResultado;
    this.mcampos.aniobalance = this.maxDate;
    this.mcampos.mescdetalle = this.conversionMesString(this.maxDate.getMonth());
  }

  mostrarEstadosResultadosEnCero() {
    let findEstadoResultado = this.lregistros.filter((estadoFinanciero) => estadoFinanciero.tipofinancierocdetalle === '2');
    if (findEstadoResultado.length == 0) {
      this.lovCatalogoDetalleofCatNivelPadre.forEach(catalogoDetalle => {
        this.fijarLovCatalogosEstadoResultado(catalogoDetalle);
      });
    }
  }


  ngAfterViewInit() {
    this.consultarLovCatalogoDetalle();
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
  crearNuevo() {
    super.crearNuevo();
    this.registro.pk.ccompania = this.appService.dtoServicios.mradicacion.ccompania;
    if (this.esJuridicio) {
      this.registro.pk.mesccatalogo = 4;
      this.registro.pk.periodo = this.mcampos.aniobalance.getFullYear();;
      this.registro.pk.mescdetalle = this.mcampos.mescdetalle;
      this.registro.pk.cpersona = this.mfiltros.pk_cpersona;
    }
    this.registro.tipofinancieroccatalogo = 300;
    this.registro.tipofinancierocdetalle = '2';
  }

  actualizar() {
    super.actualizar();
    if (this.esJuridicio) {
      this.registro.pk.mesccatalogo = 4;
      this.registro.pk.periodo = this.mcampos.aniobalance.getFullYear();
      this.registro.pk.mescdetalle = this.mcampos.mescdetalle;
      this.registro.pk.cpersona = this.mfiltros.pk_cpersona;
      // this.registro.pk.mescdetalle = this.conversionMesString(this.mcampos.mescdetalle);
    }
  }

  eliminar() {
    super.eliminar();
    this.validarEstadoResultado();
  }

  cancelar() {
    super.cancelar();
  }

  public selectRegistro(registro: any) {
    super.selectRegistro(registro);
  }

  // Inicia CONSULTA *********************
  // BUSQUEDA BEAN PRINCIPAL
  consultar() {
    this.encerarConsulta();
    this.fijarFiltrosConsulta();
    this.crearDtoConsulta();
    super.consultar();
  }

  // CATALOGO DETALLE ESTADO RESULTADO
  consultarLovCatalogoDetalle() {
    this.encerarConsulta();
    this.consultarDtoCatalogoDetalle();
    super.consultar();
  }

  consultarEstResultadoMesPeriodo() {
    this.encerarConsulta();
    this.crearDtoConsultaEstadoResultado();
    super.consultar();
  }

  consultarDtoCatalogoDetalle() {
    const consultaCatalogoDetalle = this.lovCatalogosActivos.crearDtoConsulta();
    consultaCatalogoDetalle.addFiltroEspecial(`t.pk.ccatalogo in (${Object.values(this.codigo.estadoresultado).join(",")})`, '');

    this.addConsultaPorAlias(this.lovCatalogosActivos.alias, consultaCatalogoDetalle);
    return consultaCatalogoDetalle;
  }

  public crearDtoConsultaEstadoResultado(): Consulta {
    // this.encerarConsulta();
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
    consulta.cantidad = 100;
    consulta.addSubquery('TgenCatalogoDetalle', 'nombre', 'cuenta', 'i.pk.ccatalogo=t.financieroccatalogo and i.pk.cdetalle=t.financierocdetalle');
    consulta.addSubquery('TgenCatalogo', 'nombre', 'cuentaPadre', 'i.pk=t.financieroccatalogo');
    consulta.addSubquery('TgenCatalogo', 'pk', 'cuentaPadreId', 'i.pk=t.financieroccatalogo');
    this.addConsulta(consulta);
    return consulta;
  }

  public fijarFiltrosConsulta() {
    this.mfiltros.pk_ccompania = this.appService.dtoServicios.mradicacion.ccompania;
    this.mfiltros.pk_periodo = this.maxDate.getFullYear();
    this.mfiltros.pk_mesccatalogo = 4;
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
    if ('CATESTRESULTADO' in resp) {
      this.lcatNivelEstadoResultado = resp.CATESTRESULTADO as CatalogoNivel[];
      //Aqui defino los totales para el estado de resultado
      this.lcatNivelEstadoResultado.forEach(catnivel => {
        Object.defineProperty(this.totalEstadoResultado, catnivel.pk, {
          value: 0,
          writable: true
        });
      });
    }

    if ('INDICADORES' in resp) {
      const lista: CatalogoNivel[] = resp.INDICADORES;
      this.lcatNivelIndicadoresPadre = lista.filter(v => v.ccatalogopadre === '309');
      this.lcatNivelIndicadoresHijo = lista.filter(v => v.ccatalogopadre !== '309');
    }

    if ('ACTIVOS' in resp) {
      this.lcatNivelActivo = resp.ACTIVOS;
    }

    if ('PASIVOS' in resp) {
      this.lcatNivelPasivo = resp.PASIVOS;
    }

    if ('LOVCATALOGODETALLE' in resp) {
      this.lovCatalogoDetalleofCatNivelPadre = resp.LOVCATALOGODETALLE;
      if (this.esPostQuery) {
        this.mostrarEstadosResultadosEnCero();
      }
    }

    if ('ESTADORESULTADO' in resp) {
      this.mostrarEstadosResultadosEnCero();
      this.esPostQuery = false;
    }

    this.validarBalanceWithoutMessage();
    this.validarEstadoResultadoSinMensaje();
  }

  postQueryCatalogos(resp) {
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

  obtenerTotalesEstadoResultado(datoHijo: any) {
    this.totalEstadoResultado = datoHijo;
  }

  validarBalance() {
    super.limpiarMensajes();
    let esvalido = false;

    this.totalActivoConHijo();
    this.totalPasivoConHijo();
    this.totalPatrimonioConHijo();

    let totalPasivoconPatrimonio = this.totalesEstadoFinanciero.pasivo.total + this.totalesEstadoFinanciero.patrimonio.total;
    let condicionValida: boolean = this.totalesEstadoFinanciero.activo.total == totalPasivoconPatrimonio;


    if (this.totalesEstadoFinanciero.activo.total == 0) {
      this.mostrarMensajeError("debe ingresar valores en las cuentas de activos.".toUpperCase());
      return esvalido;
    }

    if (totalPasivoconPatrimonio == 0) {
      this.mostrarMensajeError("debe ingresar valores en las cuenta pasivo y patrimonio".toUpperCase());
      return esvalido;
    }

    if (totalPasivoconPatrimonio > this.totalesEstadoFinanciero.activo.total) {
      this.mostrarMensajeError("TOTAL DE PASIVOS Y PATRIMONIO NO PUEDE SER MAYOR A LOS DE ACTIVOS");
    }

    if (condicionValida) {
      esvalido = true;
    }

    return esvalido;
  }

  validarBalanceWithoutMessage() {
    super.limpiarMensajes();
    this.totalActivoConHijo();
    this.totalPasivoConHijo();
    this.totalPatrimonioConHijo();
  }

  totalActivoConHijo() {
    let sumaTotal: number = 0;
    this.totalesEstadoFinanciero.activo.lista = [];
    this.totalesEstadoFinanciero.activo.total = 0;
    for (const activo of this.lcatNivelActivo) {
      let sumaporActivo: number = 0;
      let lovActivo: EstadosFinancierosI[] = [];
      if (activo.pk == activo.mdatos.cpadre) {
        lovActivo = this.refactListaBalanceConHijo(activo.pk, activo.mdatos.codigo);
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
      if (pasivo.pk == pasivo.mdatos.cpadre) {
        lov = this.refactListaBalanceConHijo(pasivo.pk, pasivo.mdatos.codigo);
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

  encerarTotalesResultados() {
    this.totalEstadoResultado[this.codigo.estadoresultado.costoventasproduccion] = 0;
    this.totalEstadoResultado[this.codigo.estadoresultado.gastooperacion] = 0;
    this.totalEstadoResultado[this.codigo.estadoresultado.margenbruto] = 0;
    this.totalEstadoResultado[this.codigo.estadoresultado.resultadoperiodo] = 0;
    this.totalEstadoResultado[this.codigo.estadoresultado.utilidadimpuestoempleado] = 0;
    this.totalEstadoResultado[this.codigo.estadoresultado.utilidadoperativa] = 0;
    this.totalEstadoResultado[this.codigo.estadoresultado.ventastotales] = 0;
    this.mcampos.totalEstadoResultado = this.totalEstadoResultado;
  }

  public buscarPorAnioyMes() {
    if (this.mcampos.mescdetalle == null) {
      super.mostrarMensajeError('SE DEBE SELECCIONAR UN MES'.toUpperCase());
      return;
    }
    this.encerarTotalesBalance();
    this.encerarTotalesResultados();
    if (this.tran == 2 || this.lovCatalogoDetalleofCatNivelPadre.length == 0) {
      this.consultarLovCatalogoDetalle();
    }
    this.consultarEstResultadoMesPeriodo();
  }

  public fijarLovCatalogosEstadoResultado(reg: CatalogoDetalle): void {
    this.crearNuevo();
    this.registro.financieroccatalogo = reg.pk.ccatalogo;
    this.registro.financierocdetalle = reg.pk.cdetalle;
    this.registro.monto = 0;
    this.registro.observacion = '';
    this.registro.descripcion = '';
    this.registro.mdatos.cuenta = reg.nombre;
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

  public refactListaBalanceConHijo(codigoCatalogo: string, codigoPadre: string): EstadosFinancierosI[] {
    let lista: EstadosFinancierosI[] = [];
    const registroMapper: EstadosFinancierosI[] = this.lregistros as EstadosFinancierosI[];
    let find = registroMapper.filter((estadoFinanciero) => estadoFinanciero.financieroccatalogo === Number(codigoCatalogo) || estadoFinanciero.financieroccatalogo === Number(codigoPadre));
    lista = lista.concat(find);
    return lista;
  }

  public refactIndicadoresHijo(findPadre: string) {
    return this.lcatNivelIndicadoresHijo.filter(v => v.ccatalogopadre === findPadre);
  }

  calcularIndicadorLiquidez(cliquidezHijo: string): number {
    let valortotal: number = 0;
    let obInventario: ListaEstadoFinancieroI = this.totalesEstadoFinanciero.activo.lista.find(v => v.id === this.codigo.activo.inventario);
    let obActivoCorriente: ListaEstadoFinancieroI = this.totalesEstadoFinanciero.activo.lista.find(v => v.id === this.codigo.activo.corriente);
    let obPasivoCorriente: ListaEstadoFinancieroI = this.totalesEstadoFinanciero.pasivo.lista.find(v => v.id === this.codigo.pasivo.corriente);
    switch (cliquidezHijo) {
      case this.codigo.indicadores.liquidez.hijo.acida.toString():
        if (obPasivoCorriente) {
          valortotal = obPasivoCorriente.value != 0 ? (obActivoCorriente.value - obInventario.value) / obPasivoCorriente.value : valortotal;
          // valortotal = (obActivoCorriente.value - obInventario.value) / obPasivoCorriente.value;
        }
        break;
      case this.codigo.indicadores.liquidez.hijo.corriente.toString():
        if (obPasivoCorriente) {
          valortotal = obPasivoCorriente.value != 0 ? obActivoCorriente.value / obPasivoCorriente.value : valortotal;
          // valortotal = obActivoCorriente.value / obPasivoCorriente.value;
        }
        break;
      case this.codigo.indicadores.liquidez.hijo.capitaltrabajo.toString():
        valortotal = (obActivoCorriente ? obActivoCorriente.value : 0) - (obPasivoCorriente ? obPasivoCorriente.value : 0);
        break;
    }
    return valortotal;
  }

  calcularIndicadorActividad(cactividadHijo: string) {
    let valorTotal: number = 0;
    // let obMateriaPrimaCostoVenta = this.lregistros.find(v => v.financieroccatalogo === this.codigo.estadoresultado.costoventasproduccion && v.financierocdetalle === '2');
    switch (cactividadHijo) {
      case this.codigo.indicadores.actividad.hijo.pmc:
        let obVentaCredito = this.lregistros.find(v => v.financieroccatalogo === this.codigo.estadoresultado.ventastotales && v.financierocdetalle === '2');
        let obCuentaporCobrar = this.lregistros.find(v => v.financieroccatalogo === this.codigo.activo.corriente && v.financierocdetalle == '4');

        if (obVentaCredito) {
          if (obVentaCredito.monto > 0) {
            valorTotal = obCuentaporCobrar && obVentaCredito.monto > 0 ? obCuentaporCobrar.monto / obVentaCredito.monto * 30 : 0;
          }
        }
        break;
      case this.codigo.indicadores.actividad.hijo.pmp:
        let obProveedores = this.lregistros.find(v => v.financieroccatalogo === this.codigo.pasivo.corriente && v.financierocdetalle === '1');
        if (this.comprascredito != 0) {
          valorTotal = obProveedores ? obProveedores.monto / this.comprascredito * 30 : 0;
          // valorTotal = obProveedores.monto / this.comprascredito * 30;
        }
        break;
      // PMD MERCADERIA
      case this.codigo.indicadores.actividad.hijo.pmdmercad:
        let obMateriaPrimaInv = this.lregistros.find(v => v.financieroccatalogo === this.codigo.activo.inventario && v.financierocdetalle === '2');
        let obMercaderiaCostoVenta = this.lregistros.find(v => v.financieroccatalogo === this.codigo.estadoresultado.costoventasproduccion && v.financierocdetalle === '1');
        if (obMercaderiaCostoVenta) {
          valorTotal = obMateriaPrimaInv && obMercaderiaCostoVenta.monto > 0 ? obMateriaPrimaInv.monto / obMercaderiaCostoVenta.monto * 30 : 0;
        }
        break;
      case this.codigo.indicadores.actividad.hijo.pmdmp:
        let obMateriaPrimaCostoVenta = this.lregistros.find(v => v.financieroccatalogo === this.codigo.estadoresultado.costoventasproduccion && v.financierocdetalle === '2');
        let obProductoProcesos = this.lregistros.find(v => v.financieroccatalogo === this.codigo.activo.inventario && v.financierocdetalle === '3');
        if (obMateriaPrimaCostoVenta) {
          valorTotal = obProductoProcesos && obMateriaPrimaCostoVenta.monto > 0 ? obProductoProcesos.monto / obMateriaPrimaCostoVenta.monto * 30 : 0;
        }
        break;
      case this.codigo.indicadores.actividad.hijo.pmdpt:
        let totalCostoventasproduccion = this.totalEstadoResultado[this.codigo.estadoresultado.costoventasproduccion.toString()];
        let obProductosTerminados = this.lregistros.find(v => v.financieroccatalogo === this.codigo.activo.inventario && v.financierocdetalle === '4');
        if (totalCostoventasproduccion != 0) {
          valorTotal = obProductosTerminados ? obProductosTerminados.monto / totalCostoventasproduccion * 30 : valorTotal;
        }
        break;
    }
    return valorTotal;
  }

  calcularIndicadorEndeudamiento(cendeudamiento: string) {
    let valorTotal: number = 0;
    switch (cendeudamiento) {
      case this.codigo.indicadores.endeudamiento.hijo.endeud:
        let obPasivoCorriente: ListaEstadoFinancieroI = this.totalesEstadoFinanciero.pasivo.lista.find(v => v.id === this.codigo.pasivo.corriente);
        if (this.totalesEstadoFinanciero.pasivo.total != 0) {
          valorTotal = obPasivoCorriente.value / this.totalesEstadoFinanciero.pasivo.total;
        }
        break;
      case this.codigo.indicadores.endeudamiento.hijo.apalancamiento:
        if (this.totalesEstadoFinanciero.patrimonio.total != 0) {
          valorTotal = this.totalesEstadoFinanciero.activo.total / this.totalesEstadoFinanciero.patrimonio.total
        }
        break;
      case this.codigo.indicadores.endeudamiento.hijo.deuda:
        if (this.totalesEstadoFinanciero.patrimonio.total != 0) {
          valorTotal = this.totalesEstadoFinanciero.pasivo.total / this.totalesEstadoFinanciero.patrimonio.total;
        }
        break;
      case this.codigo.indicadores.endeudamiento.hijo.deudafutura:
        if (this.totalesEstadoFinanciero.patrimonio.total != 0) {
          valorTotal = this.totalesEstadoFinanciero.pasivo.total + this.ultimocredito / this.totalesEstadoFinanciero.patrimonio.total
        }
        break;
    }
    // para salir en porcentaje
    return Math.round(valorTotal * 100);
  }

  calcularIndicadorRentabilidad(crentabilidad: string) {
    let valorTotal: number = 0;
    switch (crentabilidad) {
      case this.codigo.indicadores.rentabilidad.hijo.margenbruto:
        let obVentasContado = this.lregistros.find(v => v.financieroccatalogo === this.codigo.estadoresultado.ventastotales && v.financierocdetalle === '1');
        let obVentasCredito = this.lregistros.find(v => v.financieroccatalogo === this.codigo.estadoresultado.ventastotales && v.financierocdetalle === '2');
        let totalmargenBruto = this.totalEstadoResultado[this.codigo.estadoresultado.margenbruto.toString()];
        if (obVentasContado && obVentasCredito) {
          valorTotal = obVentasContado.monto != 0 ? totalmargenBruto / (obVentasContado.monto + obVentasCredito.monto) : valorTotal;
        }
        break;

      case this.codigo.indicadores.rentabilidad.hijo.rentabinvers:
        let totalresultadoPeriodo: number = this.totalEstadoResultado[this.codigo.estadoresultado.resultadoperiodo.toString()];
        if (this.totalesEstadoFinanciero.patrimonio.total != 0) {
          valorTotal = totalresultadoPeriodo / this.totalesEstadoFinanciero.patrimonio.total;
        }
        break;
      case this.codigo.indicadores.rentabilidad.hijo.rentabvtas:
        let totalresultadoPeriodo2: number = this.totalEstadoResultado[this.codigo.estadoresultado.resultadoperiodo.toString()];
        let ventasTotales: number = this.totalEstadoResultado[this.codigo.estadoresultado.ventastotales.toString()];
        if (ventasTotales != 0) {
          valorTotal = totalresultadoPeriodo2 / ventasTotales;
        }
        break;
    }
    // para salir en porcentaje
    return valorTotal * 100;
  }

  calcularIndicador(codigo: string, cpadre: string) {
    let valor: number = 0;
    switch (cpadre) {
      case this.codigo.indicadores.liquidez.codigo:
        valor = this.calcularIndicadorLiquidez(codigo);
        break;
      case this.codigo.indicadores.actividad.codigo:
        valor = this.calcularIndicadorActividad(codigo);
        break;
      case this.codigo.indicadores.endeudamiento.codigo:
        valor = this.calcularIndicadorEndeudamiento(codigo);
        break;
      case this.codigo.indicadores.rentabilidad.codigo:
        valor = this.calcularIndicadorRentabilidad(codigo);
        break;
    }
    return valor.toFixed(2);
  }


  calcularTotalParcialPorCodigo(codigo: string) {
    let suma: number = 0;
    const listaTotalesPorCuenta = this.refactListaBalanceActivos(codigo);
    listaTotalesPorCuenta.forEach((cuenta) => {
      suma += cuenta.monto;
    })
    return suma;
  }

  calcularTotalEstadoResultado() {
    for (const estadoResultado of this.lcatNivelEstadoResultado) {
      switch (estadoResultado.pk) {
        case this.codigo.estadoresultado.costoventasproduccion.toString():
          // costo de ventas/ produccion
          this.totalEstadoResultado[this.codigo.estadoresultado.costoventasproduccion] = this.calcularTotalParcialPorCodigo(estadoResultado.pk)
          break;
        case this.codigo.estadoresultado.ventastotales.toString():
          // ventas totales
          this.totalEstadoResultado[this.codigo.estadoresultado.ventastotales] = this.calcularTotalParcialPorCodigo(estadoResultado.pk);
          break;
        case this.codigo.estadoresultado.margenbruto.toString():
          // el calculo de margen bruto
          this.totalEstadoResultado[this.codigo.estadoresultado.margenbruto] = this.totalEstadoResultado[this.codigo.estadoresultado.ventastotales] - this.totalEstadoResultado[this.codigo.estadoresultado.costoventasproduccion];
          break;
        case this.codigo.estadoresultado.gastooperacion.toString():
          // gasto de operacion
          this.totalEstadoResultado[this.codigo.estadoresultado.gastooperacion] = this.calcularTotalParcialPorCodigo(estadoResultado.pk);
          break;
        case this.codigo.estadoresultado.utilidadoperativa.toString():
          //utitilidad operativa
          this.totalEstadoResultado[this.codigo.estadoresultado.utilidadoperativa] = this.totalEstadoResultado[this.codigo.estadoresultado.margenbruto] - this.totalEstadoResultado[this.codigo.estadoresultado.gastooperacion];
          break;
        case this.codigo.estadoresultado.utilidadimpuestoempleado.toString():
          //utilidad antes de impuesto y empleados
          const cuentaDetalle: EstadosFinancierosI[] = this.refactListaBalanceActivos(estadoResultado.pk);
          let valorGastosFinancieros: number = 0;
          let valorOtrosIngresos: number = 0;
          cuentaDetalle.forEach(cuenta => {
            //Si es gastos financieros
            if (cuenta.financierocdetalle == '1') {
              valorGastosFinancieros = cuenta.monto;
            } else {
              valorOtrosIngresos = cuenta.monto;
            }
          });
          this.totalEstadoResultado[this.codigo.estadoresultado.utilidadimpuestoempleado] = this.totalEstadoResultado[this.codigo.estadoresultado.utilidadoperativa] - valorGastosFinancieros + valorOtrosIngresos;
          break;
        case this.codigo.estadoresultado.resultadoperiodo.toString():
          //resultado de periodo
          this.totalEstadoResultado[this.codigo.estadoresultado.resultadoperiodo] = this.totalEstadoResultado[this.codigo.estadoresultado.utilidadimpuestoempleado] - this.calcularTotalParcialPorCodigo(estadoResultado.pk);
          break;
      }
    }
    this.mcampos.totalEstadoResultado = this.totalEstadoResultado;
  }

  validarEstadoResultado() {
    super.limpiarMensajes();
    let esvalido = false;
    this.calcularTotalEstadoResultado();

    if (this.totalesEstadoFinanciero.activo.total == 0
      && this.totalesEstadoFinanciero.pasivo.total == 0
      && this.totalesEstadoFinanciero.patrimonio.total == 0) {
      esvalido = true;
      return esvalido;
    }


    if (this.totalEstadoResultado[this.codigo.estadoresultado.ventastotales] == 0) {
      this.mostrarMensajeError("debe ingresar valores en las cuentas de ventas totales.[ESTADO DE RESULTADO]".toUpperCase());
      return esvalido;
    }

    if (this.totalEstadoResultado[this.codigo.estadoresultado.costoventasproduccion] == 0) {
      this.mostrarMensajeError("debe ingresar valores en las cuentas costo de ventas/ producción. [ESTADO DE RESULTADO]".toUpperCase());
      return esvalido;
    }

    if (this.totalEstadoResultado[this.codigo.estadoresultado.gastooperacion] == 0) {
      this.mostrarMensajeError("debe ingresar valores en las cuentas de gasto de operación. [ESTADO DE RESULTADO]".toUpperCase());
      return esvalido;
    }

    esvalido = true;
    return esvalido;
  }

  validarEstadoResultadoSinMensaje() {
    super.limpiarMensajes();
    this.calcularTotalEstadoResultado();
  }

  borrarRegistrosPivote() {
    const esTotalCVP: Boolean = this.totalEstadoResultado[this.codigo.estadoresultado.costoventasproduccion] === 0;
    const esTotalGO: Boolean = this.totalEstadoResultado[this.codigo.estadoresultado.gastooperacion] === 0;
    const esTotalMB: Boolean = this.totalEstadoResultado[this.codigo.estadoresultado.margenbruto] === 0;
    const esTotalRP: Boolean = this.totalEstadoResultado[this.codigo.estadoresultado.resultadoperiodo] === 0;
    const esTotalUIE: Boolean = this.totalEstadoResultado[this.codigo.estadoresultado.utilidadimpuestoempleado] === 0;
    const esTotalUO: Boolean = this.totalEstadoResultado[this.codigo.estadoresultado.utilidadoperativa] === 0;
    const esTotalVTAS: Boolean = this.totalEstadoResultado[this.codigo.estadoresultado.ventastotales] === 0;

    if (esTotalCVP && esTotalGO && esTotalMB && esTotalRP && esTotalUIE && esTotalUO && esTotalVTAS) {
      this.lregistros = [];
    }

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
    this.mostrarEstadosResultadosEnCero();
  }
  // Fin Mantenimiento *****************************8

  obtenerBalanceTotales(totales: TotalEstadosFinancieroI) {
    this.totalesEstadoFinanciero = totales;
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
